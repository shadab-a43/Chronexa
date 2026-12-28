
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


def test_create_teacher(client):
    response = client.post(
        "/api/teachers/",
        json={
            "name": "Dr. Rahul Sharma",
            "department": "Computer Science",
            "designation": "Assistant Professor",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "description": "DBMS Faculty",
        },
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Dr. Rahul Sharma"
    assert response.json()["department"] == "Computer Science"


def test_list_teachers(client):
    client.post(
        "/api/teachers/",
        json={"name": "Dr. Rahul Sharma"},
    )

    response = client.get("/api/teachers/")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Dr. Rahul Sharma"


def test_retrieve_teacher(client):
    create_response = client.post(
        "/api/teachers/",
        json={"name": "Dr. Amit Kumar"},
    )

    teacher_id = create_response.json()["id"]

    response = client.get(f"/api/teachers/{teacher_id}")

    assert response.status_code == 200
    assert response.json()["name"] == "Dr. Amit Kumar"


def test_update_teacher(client):
    create_response = client.post(
        "/api/teachers/",
        json={"name": "Dr. Amit Kumar"},
    )

    teacher_id = create_response.json()["id"]

    response = client.put(
        f"/api/teachers/{teacher_id}",
        json={
            "name": "Dr. Amit Sharma",
            "department": "Computer Science",
        },
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Dr. Amit Sharma"
    assert response.json()["department"] == "Computer Science"


def test_delete_teacher(client):
    create_response = client.post(
        "/api/teachers/",
        json={"name": "Dr. Neha Singh"},
    )

    teacher_id = create_response.json()["id"]

    response = client.delete(f"/api/teachers/{teacher_id}")

    assert response.status_code == 204

    retrieve_response = client.get(
        f"/api/teachers/{teacher_id}"
    )

    assert retrieve_response.status_code == 404


def test_invalid_teacher_name_rejected(client):
    response = client.post(
        "/api/teachers/",
        json={"name": "A"},
    )

    assert response.status_code == 422


def test_teacher_not_found(client):
    response = client.get("/api/teachers/999")

    assert response.status_code == 404
