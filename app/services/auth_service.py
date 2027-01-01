
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.teacher import Teacher
from app.schemas.user import UserRegister
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)


def register_user(
    db: Session,
    user_data: UserRegister,
) -> tuple[User | None, str | None]:

    email = str(user_data.email).strip().lower()

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        return None, "An account with this email already exists."

    if user_data.role == "teacher":
        teacher = db.get(Teacher, user_data.teacher_id)

        if not teacher:
            return None, "Teacher record not found."

        existing_teacher_account = db.scalar(
            select(User).where(
                User.teacher_id == user_data.teacher_id
            )
        )

        if existing_teacher_account:
            return None, "This teacher already has a login account."

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        hashed_password=hash_password(user_data.password),
        role=user_data.role,
        teacher_id=user_data.teacher_id,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user, None


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> tuple[User | None, str | None]:

    normalized_email = email.strip().lower()

    user = db.scalar(
        select(User).where(User.email == normalized_email)
    )

    if not user or not verify_password(
        password,
        user.hashed_password,
    ):
        return None, "Invalid email or password."

    if not user.is_active:
        return None, "This account has been deactivated."

    return user, None


def generate_login_token(user: User) -> str:
    return create_access_token(user.id)


def provision_admin_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
) -> tuple[User | None, str | None]:
    """Create an admin account through an authorized setup process."""

    normalized_email = email.strip().lower()
    normalized_name = full_name.strip()

    if len(normalized_name) < 2 or len(normalized_name) > 100:
        return None, "Full name must be between 2 and 100 characters."

    if not normalized_email:
        return None, "Email is required."

    if len(password) < 8 or len(password) > 128:
        return None, "Password must be between 8 and 128 characters."

    existing_user = db.scalar(
        select(User).where(User.email == normalized_email)
    )

    if existing_user:
        return None, "An account with this email already exists."

    admin_user = User(
        full_name=normalized_name,
        email=normalized_email,
        hashed_password=hash_password(password),
        role="admin",
        teacher_id=None,
    )

    try:
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

    except Exception:
        db.rollback()
        raise

    return admin_user, None
