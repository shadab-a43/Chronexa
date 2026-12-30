
import pytest
from fastapi.testclient import TestClient

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database.connection import get_db
from app.database.base import Base


# Configure an isolated in-memory test database.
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


# Provide database sessions to test requests.
def override_get_db():
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


# Configure an isolated test client.
@pytest.fixture()
def client():
    previous_override = app.dependency_overrides.get(get_db)

    app.dependency_overrides[get_db] = override_get_db

    Base.metadata.create_all(bind=engine)

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        Base.metadata.drop_all(bind=engine)

        if previous_override is None:
            app.dependency_overrides.pop(get_db, None)
        else:
            app.dependency_overrides[get_db] = previous_override


# Test classroom creation.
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


# Test classroom listing.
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


# Test retrieving a classroom.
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


# Test classroom update.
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


# Test classroom deletion.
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


# Test invalid classroom capacity.
def test_create_classroom_invalid_capacity(client):
    response = client.post(
        "/api/classrooms/",
        json={
            "name": "Invalid Room",
            "capacity": 0,
        },
    )

    assert response.status_code == 422


# Test invalid classroom room type.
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


# Test retrieving a nonexistent classroom.
def test_retrieve_classroom_not_found(client):
    response = client.get("/api/classrooms/999")

    assert response.status_code == 404


# Test updating a nonexistent classroom.
def test_update_classroom_not_found(client):
    response = client.put(
        "/api/classrooms/999",
        json={"capacity": 50},
    )

    assert response.status_code == 404


# Test deleting a nonexistent classroom.
def test_delete_classroom_not_found(client):
    response = client.delete(
        "/api/classrooms/999"
    )

    assert response.status_code == 404
