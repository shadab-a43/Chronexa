
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.teacher import (
    TeacherCreate,
    TeacherResponse,
    TeacherUpdate,
)
from app.services.teacher_service import (
    create_teacher,
    delete_teacher,
    get_teacher,
    get_teachers,
    update_teacher,
)


router = APIRouter(
    prefix="/api/teachers",
    tags=["Teachers"],
)


@router.get("/", response_model=list[TeacherResponse])
def list_teachers(db: Session = Depends(get_db)):
    return get_teachers(db)


@router.get("/{teacher_id}", response_model=TeacherResponse)
def retrieve_teacher(
    teacher_id: int,
    db: Session = Depends(get_db),
):
    teacher = get_teacher(db, teacher_id)

    if teacher is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Teacher not found.",
        )

    return teacher


@router.post(
    "/",
    response_model=TeacherResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_teacher(
    teacher_data: TeacherCreate,
    db: Session = Depends(get_db),
):
    return create_teacher(db, teacher_data)


@router.put("/{teacher_id}", response_model=TeacherResponse)
def edit_teacher(
    teacher_id: int,
    teacher_data: TeacherUpdate,
    db: Session = Depends(get_db),
):
    teacher = get_teacher(db, teacher_id)

    if teacher is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Teacher not found.",
        )

    return update_teacher(db, teacher, teacher_data)


@router.delete("/{teacher_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_teacher(
    teacher_id: int,
    db: Session = Depends(get_db),
):
    teacher = get_teacher(db, teacher_id)

    if teacher is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Teacher not found.",
        )

    delete_teacher(db, teacher)
