
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.connection import get_db
from app.main import app
import app.models as models


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )

    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def test_create_subject(client):
    response = client.post(
        "/api/subjects/",
        json={
            "name": "DBMS",
            "code": "CS301",
            "semester": 3,
            "credits": 4,
            "description": "Database Management Systems",
        },
    )

    assert response.status_code == 201
    assert response.json()["name"] == "DBMS"
    assert response.json()["semester"] == 3


def test_list_subjects(client):
    client.post(
        "/api/subjects/",
        json={"name": "DBMS", "semester": 3},
    )

    response = client.get("/api/subjects/")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "DBMS"


def test_retrieve_subject(client):
    create_response = client.post(
        "/api/subjects/",
        json={"name": "OOPS", "semester": 3},
    )

    subject_id = create_response.json()["id"]

    response = client.get(f"/api/subjects/{subject_id}")

    assert response.status_code == 200
    assert response.json()["name"] == "OOPS"


def test_update_subject(client):
    create_response = client.post(
        "/api/subjects/",
        json={"name": "DBMS", "semester": 3},
    )

    subject_id = create_response.json()["id"]

    response = client.put(
        f"/api/subjects/{subject_id}",
        json={"name": "Advanced DBMS"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Advanced DBMS"


def test_delete_subject(client):
    create_response = client.post(
        "/api/subjects/",
        json={"name": "IoT", "semester": 3},
    )

    subject_id = create_response.json()["id"]

    response = client.delete(f"/api/subjects/{subject_id}")

    assert response.status_code == 204

    retrieve_response = client.get(
        f"/api/subjects/{subject_id}"
    )

    assert retrieve_response.status_code == 404


def test_duplicate_subject_rejected(client):
    payload = {"name": "DBMS", "semester": 3}

    first_response = client.post("/api/subjects/", json=payload)
    second_response = client.post("/api/subjects/", json=payload)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_invalid_semester_rejected(client):
    response = client.post(
        "/api/subjects/",
        json={"name": "DBMS", "semester": 13},
    )

    assert response.status_code == 422


def test_subject_not_found(client):
    response = client.get("/api/subjects/999")

    assert response.status_code == 404
