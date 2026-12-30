
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.connection import get_db
from app.database.base import Base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool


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


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture()
def client():
    Base.metadata.create_all(bind=engine)

    with TestClient(app) as test_client:
        yield test_client

    Base.metadata.drop_all(bind=engine)


def create_subject(client, name="DBMS"):
    response = client.post(
        "/api/subjects/",
        json={
            "name": name,
            "semester": 3,
            "credits": 4,
        },
    )
    assert response.status_code == 201
    return response.json()["id"]


def create_teacher(client, name="Teacher One"):
    response = client.post(
        "/api/teachers/",
        json={"name": name},
    )
    assert response.status_code == 201
    return response.json()["id"]


def create_classroom(client, name="Room 101"):
    response = client.post(
        "/api/classrooms/",
        json={
            "name": name,
            "capacity": 60,
        },
    )
    assert response.status_code == 201
    return response.json()["id"]


def create_lecture(
    client,
    subject_id=None,
    teacher_id=None,
    classroom_id=None,
    day="Monday",
    start="09:00:00",
    end="10:00:00",
    lecture_type="lecture",
):
    if subject_id is None:
        subject_id = create_subject(client)

    if teacher_id is None:
        teacher_id = create_teacher(client)

    if classroom_id is None:
        classroom_id = create_classroom(client)

    response = client.post(
        "/api/lectures/",
        json={
            "subject_id": subject_id,
            "teacher_id": teacher_id,
            "classroom_id": classroom_id,
            "day_of_week": day,
            "start_time": start,
            "end_time": end,
            "lecture_type": lecture_type,
            "description": "Test lecture",
        },
    )

    return response


def test_create_lecture(client):
    response = create_lecture(client)

    assert response.status_code == 201
    assert response.json()["day_of_week"] == "Monday"
    assert response.json()["start_time"] == "09:00:00"
    assert response.json()["end_time"] == "10:00:00"


def test_list_lectures(client):
    create_lecture(client)

    response = client.get("/api/lectures/")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_retrieve_lecture(client):
    create_response = create_lecture(client)
    lecture_id = create_response.json()["id"]

    response = client.get(f"/api/lectures/{lecture_id}")

    assert response.status_code == 200
    assert response.json()["id"] == lecture_id


def test_update_lecture(client):
    create_response = create_lecture(client)
    lecture_id = create_response.json()["id"]

    data = create_response.json()
    data.update({
        "day_of_week": "Tuesday",
        "start_time": "11:00:00",
        "end_time": "12:00:00",
        "description": "Updated lecture",
    })

    response = client.put(
        f"/api/lectures/{lecture_id}",
        json=data,
    )

    assert response.status_code == 200
    assert response.json()["day_of_week"] == "Tuesday"
    assert response.json()["description"] == "Updated lecture"


def test_delete_lecture(client):
    create_response = create_lecture(client)
    lecture_id = create_response.json()["id"]

    response = client.delete(f"/api/lectures/{lecture_id}")

    assert response.status_code == 204

    retrieve_response = client.get(
        f"/api/lectures/{lecture_id}"
    )

    assert retrieve_response.status_code == 404


def test_create_lecture_invalid_time(client):
    response = create_lecture(
        client,
        start="11:00:00",
        end="10:00:00",
    )

    assert response.status_code == 422


def test_create_lecture_invalid_subject(client):
    teacher_id = create_teacher(client)
    classroom_id = create_classroom(client)

    response = create_lecture(
        client,
        subject_id=999,
        teacher_id=teacher_id,
        classroom_id=classroom_id,
    )

    assert response.status_code == 409


def test_create_lecture_invalid_teacher(client):
    subject_id = create_subject(client)
    classroom_id = create_classroom(client)

    response = create_lecture(
        client,
        subject_id=subject_id,
        teacher_id=999,
        classroom_id=classroom_id,
    )

    assert response.status_code == 409


def test_create_lecture_invalid_classroom(client):
    subject_id = create_subject(client)
    teacher_id = create_teacher(client)

    response = create_lecture(
        client,
        subject_id=subject_id,
        teacher_id=teacher_id,
        classroom_id=999,
    )

    assert response.status_code == 409


def test_teacher_schedule_conflict(client):
    subject_id = create_subject(client)
    teacher_id = create_teacher(client)

    classroom_one = create_classroom(client, "Room 101")
    classroom_two = create_classroom(client, "Room 102")

    first = create_lecture(
        client,
        subject_id,
        teacher_id,
        classroom_one,
        start="09:00:00",
        end="10:00:00",
    )

    assert first.status_code == 201

    second = create_lecture(
        client,
        subject_id,
        teacher_id,
        classroom_two,
        start="09:30:00",
        end="10:30:00",
    )

    assert second.status_code == 409


def test_classroom_schedule_conflict(client):
    subject_id = create_subject(client)
    teacher_one = create_teacher(client, "Teacher One")
    teacher_two = create_teacher(client, "Teacher Two")
    classroom_id = create_classroom(client)

    first = create_lecture(
        client,
        subject_id,
        teacher_one,
        classroom_id,
        start="09:00:00",
        end="10:00:00",
    )

    assert first.status_code == 201

    second = create_lecture(
        client,
        subject_id,
        teacher_two,
        classroom_id,
        start="09:30:00",
        end="10:30:00",
    )

    assert second.status_code == 409


def test_back_to_back_lectures_allowed(client):
    subject_id = create_subject(client)
    teacher_id = create_teacher(client)
    classroom_id = create_classroom(client)

    first = create_lecture(
        client,
        subject_id,
        teacher_id,
        classroom_id,
        start="09:00:00",
        end="10:00:00",
    )

    second = create_lecture(
        client,
        subject_id,
        teacher_id,
        classroom_id,
        start="10:00:00",
        end="11:00:00",
    )

    assert first.status_code == 201
    assert second.status_code == 201


def test_retrieve_lecture_not_found(client):
    response = client.get("/api/lectures/999")

    assert response.status_code == 404


def test_update_lecture_not_found(client):
    response = client.put(
        "/api/lectures/999",
        json={
            "subject_id": 1,
            "teacher_id": 1,
            "classroom_id": 1,
            "day_of_week": "Monday",
            "start_time": "09:00:00",
            "end_time": "10:00:00",
            "lecture_type": "lecture",
        },
    )

    assert response.status_code == 404


def test_delete_lecture_not_found(client):
    response = client.delete("/api/lectures/999")

    assert response.status_code == 404
