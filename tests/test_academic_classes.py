
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.connection import get_db
from app.main import app
from app.models.user import User
from app.models.student_enrollment import StudentEnrollment


@pytest.fixture
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    Base.metadata.create_all(bind=engine)

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )

    session = TestingSessionLocal()

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture
def client(db_session):
    previous_overrides = app.dependency_overrides.copy()

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    app.dependency_overrides.update(previous_overrides)


@pytest.fixture
def class_payload():
    return {
        "course_name": "B.Tech CSE",
        "semester": 3,
        "section": "A",
        "academic_year": "2026-27",
    }


def create_test_class(client, payload=None):
    if payload is None:
        payload = {
            "course_name": "B.Tech CSE",
            "semester": 3,
            "section": "A",
            "academic_year": "2026-27",
        }

    return client.post(
        "/api/academic-classes/",
        json=payload,
    )


def test_create_academic_class(client, class_payload):
    response = client.post(
        "/api/academic-classes/",
        json=class_payload,
    )

    assert response.status_code == 201
    assert response.json()["course_name"] == "B.Tech CSE"
    assert response.json()["semester"] == 3
    assert response.json()["section"] == "A"


def test_create_duplicate_academic_class(client, class_payload):
    first_response = create_test_class(client, class_payload)
    second_response = create_test_class(client, class_payload)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_list_academic_classes(client, class_payload):
    create_test_class(client, class_payload)

    response = client.get("/api/academic-classes/")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_retrieve_academic_class(client, class_payload):
    create_response = create_test_class(client, class_payload)
    class_id = create_response.json()["id"]

    response = client.get(
        f"/api/academic-classes/{class_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == class_id


def test_retrieve_academic_class_not_found(client):
    response = client.get("/api/academic-classes/999")

    assert response.status_code == 404


def test_update_academic_class(client, class_payload):
    create_response = create_test_class(client, class_payload)
    class_id = create_response.json()["id"]

    response = client.put(
        f"/api/academic-classes/{class_id}",
        json={
            "section": "B",
        },
    )

    assert response.status_code == 200
    assert response.json()["section"] == "B"


def test_update_academic_class_not_found(client):
    response = client.put(
        "/api/academic-classes/999",
        json={
            "section": "B",
        },
    )

    assert response.status_code == 404


def test_create_academic_class_invalid_semester(client):
    response = client.post(
        "/api/academic-classes/",
        json={
            "course_name": "B.Tech CSE",
            "semester": 13,
            "section": "A",
            "academic_year": "2026-27",
        },
    )

    assert response.status_code == 422


def test_create_academic_class_invalid_academic_year(client):
    response = client.post(
        "/api/academic-classes/",
        json={
            "course_name": "B.Tech CSE",
            "semester": 3,
            "section": "A",
            "academic_year": "2026-28",
        },
    )

    assert response.status_code == 422


def test_delete_academic_class(client, class_payload):
    create_response = create_test_class(client, class_payload)
    class_id = create_response.json()["id"]

    response = client.delete(
        f"/api/academic-classes/{class_id}"
    )

    assert response.status_code == 204

    retrieve_response = client.get(
        f"/api/academic-classes/{class_id}"
    )

    assert retrieve_response.status_code == 404


def test_delete_academic_class_with_enrollment_rejected(
    client,
    db_session,
    class_payload,
):
    create_response = create_test_class(client, class_payload)
    class_id = create_response.json()["id"]

    student = User(
        full_name="Test Student",
        email="test.student@example.com",
        hashed_password="test-hash",
        role="student",
        teacher_id=None,
        is_active=True,
    )

    db_session.add(student)
    db_session.commit()
    db_session.refresh(student)

    enrollment = StudentEnrollment(
        user_id=student.id,
        academic_class_id=class_id,
    )

    db_session.add(enrollment)
    db_session.commit()

    response = client.delete(
        f"/api/academic-classes/{class_id}"
    )

    assert response.status_code == 409
