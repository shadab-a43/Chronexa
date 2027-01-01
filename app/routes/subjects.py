
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.dependencies.auth import require_role
from app.schemas.subject import (
    SubjectCreate,
    SubjectResponse,
    SubjectUpdate,
)
from app.services.subject_service import (
    create_subject,
    delete_subject,
    get_subject,
    get_subjects,
    update_subject,
)


router = APIRouter(
    prefix="/api/subjects",
    tags=["Subjects"],
)


# --------------------------------------------------
# VIEW SUBJECTS
# Admin, Student and Teacher
# --------------------------------------------------

@router.get("/", response_model=list[SubjectResponse])
def list_subjects(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_role("admin", "student", "teacher")
    ),
):
    return get_subjects(db)


@router.get("/{subject_id}", response_model=SubjectResponse)
def retrieve_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_role("admin", "student", "teacher")
    ),
):
    subject = get_subject(db, subject_id)

    if subject is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    return subject


# --------------------------------------------------
# CREATE SUBJECT
# Admin only
# --------------------------------------------------

@router.post(
    "/",
    response_model=SubjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_subject(
    subject_data: SubjectCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    try:
        return create_subject(db, subject_data)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A subject with this name already exists in this semester.",
        )


# --------------------------------------------------
# UPDATE SUBJECT
# Admin only
# --------------------------------------------------

@router.put("/{subject_id}", response_model=SubjectResponse)
def edit_subject(
    subject_id: int,
    subject_data: SubjectUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    subject = get_subject(db, subject_id)

    if subject is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    try:
        return update_subject(db, subject, subject_data)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A subject with this name already exists in this semester.",
        )


# --------------------------------------------------
# DELETE SUBJECT
# Admin only
# --------------------------------------------------

@router.delete(
    "/{subject_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    subject = get_subject(db, subject_id)

    if subject is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found.",
        )

    delete_subject(db, subject)

    return None
