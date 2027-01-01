
from types import SimpleNamespace

import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database.connection import get_db
from app.database.base import Base
from app.dependencies.auth import get_current_user


# --------------------------------------------------
# ISOLATED TEST DATABASE
# --------------------------------------------------

TEST_DATABASE_URL = "sqlite://"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def override_get_db():
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------
# AUTHENTICATION FIXTURES
# --------------------------------------------------

@pytest.fixture
def user_role():
    return {"role": "admin"}


@pytest.fixture
def client(user_role):
    previous_overrides = app.dependency_overrides.copy()

    def override_get_current_user():
        return SimpleNamespace(
            id=1,
            role=user_role["role"],
            is_active=True,
        )

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = (
        override_get_current_user
    )

    Base.metadata.create_all(bind=engine)

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(previous_overrides)

        Base.metadata.drop_all(bind=engine)


# --------------------------------------------------
# ADMIN CLASSROOM CRUD TESTS
# --------------------------------------------------

def test_create_classroom(client):
    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 101",
            "building": "Academic Block",
            "floor": 1,
            "capacity": 60,
            "room_type": "classroom",
        },
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Room 101"
    assert response.json()["capacity"] == 60


def test_list_classrooms(client):
    client.post(
        "/api/classrooms/",
        json={
            "name": "Room 101",
            "capacity": 60,
        },
    )

    response = client.get("/api/classrooms/")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_retrieve_classroom(client):
    create_response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 102",
            "capacity": 40,
        },
    )

    classroom_id = create_response.json()["id"]

    response = client.get(
        f"/api/classrooms/{classroom_id}"
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Room 102"


def test_update_classroom(client):
    create_response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 103",
            "capacity": 40,
        },
    )

    classroom_id = create_response.json()["id"]

    response = client.put(
        f"/api/classrooms/{classroom_id}",
        json={
            "capacity": 80,
            "description": "Updated classroom",
        },
    )

    assert response.status_code == 200
    assert response.json()["capacity"] == 80
    assert response.json()["description"] == "Updated classroom"


def test_delete_classroom(client):
    create_response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 104",
            "capacity": 30,
        },
    )

    classroom_id = create_response.json()["id"]

    response = client.delete(
        f"/api/classrooms/{classroom_id}"
    )

    assert response.status_code == 204

    retrieve_response = client.get(
        f"/api/classrooms/{classroom_id}"
    )

    assert retrieve_response.status_code == 404


def test_create_classroom_invalid_capacity(client):
    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Invalid Room",
            "capacity": 0,
        },
    )

    assert response.status_code == 422


def test_create_classroom_invalid_room_type(client):
    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Invalid Room",
            "capacity": 30,
            "room_type": "library",
        },
    )

    assert response.status_code == 422


def test_retrieve_classroom_not_found(client):
    response = client.get("/api/classrooms/999")

    assert response.status_code == 404


def test_update_classroom_not_found(client):
    response = client.put(
        "/api/classrooms/999",
        json={"capacity": 50},
    )

    assert response.status_code == 404


def test_delete_classroom_not_found(client):
    response = client.delete(
        "/api/classrooms/999"
    )

    assert response.status_code == 404


# --------------------------------------------------
# STUDENT AUTHORIZATION TESTS
# --------------------------------------------------

def test_student_cannot_create_classroom(
    client,
    user_role,
):
    user_role["role"] = "student"

    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 201",
            "capacity": 40,
        },
    )

    assert response.status_code == 403


def test_student_cannot_update_classroom(
    client,
    user_role,
):
    create_response = client.post(
        "/api/classrooms/",
        json={"name": "Room 202", "capacity": 40},
    )

    classroom_id = create_response.json()["id"]
    user_role["role"] = "student"

    response = client.put(
        f"/api/classrooms/{classroom_id}",
        json={"capacity": 60},
    )

    assert response.status_code == 403


def test_student_cannot_delete_classroom(
    client,
    user_role,
):
    create_response = client.post(
        "/api/classrooms/",
        json={"name": "Room 203", "capacity": 40},
    )

    classroom_id = create_response.json()["id"]
    user_role["role"] = "student"

    response = client.delete(
        f"/api/classrooms/{classroom_id}"
    )

    assert response.status_code == 403


# --------------------------------------------------
# TEACHER AUTHORIZATION TESTS
# --------------------------------------------------

def test_teacher_cannot_create_classroom(
    client,
    user_role,
):
    user_role["role"] = "teacher"

    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 301",
            "capacity": 40,
        },
    )

    assert response.status_code == 403


def test_teacher_cannot_update_classroom(
    client,
    user_role,
):
    create_response = client.post(
        "/api/classrooms/",
        json={"name": "Room 302", "capacity": 40},
    )

    classroom_id = create_response.json()["id"]
    user_role["role"] = "teacher"

    response = client.put(
        f"/api/classrooms/{classroom_id}",
        json={"capacity": 60},
    )

    assert response.status_code == 403


def test_teacher_cannot_delete_classroom(
    client,
    user_role,
):
    create_response = client.post(
        "/api/classrooms/",
        json={"name": "Room 303", "capacity": 40},
    )

    classroom_id = create_response.json()["id"]
    user_role["role"] = "teacher"

    response = client.delete(
        f"/api/classrooms/{classroom_id}"
    )

    assert response.status_code == 403


# --------------------------------------------------
# STUDENT AND TEACHER READ ACCESS
# --------------------------------------------------

@pytest.mark.parametrize("role", ["student", "teacher"])
def test_student_and_teacher_can_list_classrooms(
    client,
    user_role,
    role,
):
    client.post(
        "/api/classrooms/",
        json={"name": "Room 401", "capacity": 40},
    )

    user_role["role"] = role

    response = client.get("/api/classrooms/")

    assert response.status_code == 200
    assert len(response.json()) == 1


@pytest.mark.parametrize("role", ["student", "teacher"])
def test_student_and_teacher_can_retrieve_classroom(
    client,
    user_role,
    role,
):
    create_response = client.post(
        "/api/classrooms/",
        json={"name": "Room 402", "capacity": 40},
    )

    classroom_id = create_response.json()["id"]
    user_role["role"] = role

    response = client.get(
        f"/api/classrooms/{classroom_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == classroom_id


# --------------------------------------------------
# UNAUTHENTICATED ACCESS TESTS
# --------------------------------------------------

def test_unauthenticated_user_cannot_list_classrooms(client):
    app.dependency_overrides.pop(get_current_user, None)

    response = client.get("/api/classrooms/")

    assert response.status_code == 401


def test_unauthenticated_user_cannot_create_classroom(client):
    app.dependency_overrides.pop(get_current_user, None)

    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Room 501",
            "capacity": 40,
        },
    )

    assert response.status_code == 401
