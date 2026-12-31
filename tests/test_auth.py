
import pytest
import jwt

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.database.base import Base
from app.database.connection import get_db
from app.main import app
from app.models.user import User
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

    previous_overrides = app.dependency_overrides.copy()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        test_client.testing_session_local = TestingSessionLocal
        yield test_client

    app.dependency_overrides.clear()
    app.dependency_overrides.update(previous_overrides)

    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def register_student(client, email="student@example.com"):
    return client.post(
        "/api/auth/register",
        json={
            "full_name": "Test Student",
            "email": email,
            "password": "StudentPass123!",
            "role": "student",
        },
    )


def test_student_registration(client):
    response = register_student(client)

    assert response.status_code == 201
    assert response.json()["full_name"] == "Test Student"
    assert response.json()["email"] == "student@example.com"
    assert response.json()["role"] == "student"
    assert "hashed_password" not in response.json()


def test_duplicate_email_rejected(client):
    first_response = register_student(client)
    second_response = register_student(client)

    assert first_response.status_code == 201
    assert second_response.status_code == 400


def test_public_teacher_registration_rejected(client):
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Test Teacher",
            "email": "teacher@example.com",
            "password": "TeacherPass123!",
            "role": "teacher",
            "teacher_id": 1,
        },
    )

    assert response.status_code == 403


def test_login_successful(client):
    register_student(client)

    response = client.post(
        "/api/auth/login",
        json={
            "email": "student@example.com",
            "password": "StudentPass123!",
        },
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]
    assert response.json()["user"]["email"] == "student@example.com"


def test_wrong_password_rejected(client):
    register_student(client)

    response = client.post(
        "/api/auth/login",
        json={
            "email": "student@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401


def test_authenticated_profile(client):
    register_student(client)

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "student@example.com",
            "password": "StudentPass123!",
        },
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["email"] == "student@example.com"
    assert response.json()["role"] == "student"


def test_invalid_token_rejected(client):
    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": "Bearer invalid.token.value"
        },
    )

    assert response.status_code == 401


def test_expired_token_rejected(client):
    register_student(client)

    db = client.testing_session_local()

    try:
        user = db.query(User).filter(
            User.email == "student@example.com"
        ).first()

        expired_token = jwt.encode(
            {
                "sub": str(user.id),
                "iat": datetime.now(timezone.utc)
                - timedelta(minutes=60),
                "exp": datetime.now(timezone.utc)
                - timedelta(minutes=30),
            },
            settings.SECRET_KEY,
            algorithm=settings.ALGORITHM,
        )
    finally:
        db.close()

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": f"Bearer {expired_token}"
        },
    )

    assert response.status_code == 401


def test_deactivated_account_rejected(client):
    register_student(client)

    db = client.testing_session_local()

    try:
        user = db.query(User).filter(
            User.email == "student@example.com"
        ).first()

        user.is_active = False
        db.commit()
    finally:
        db.close()

    response = client.post(
        "/api/auth/login",
        json={
            "email": "student@example.com",
            "password": "StudentPass123!",
        },
    )

    assert response.status_code == 401
