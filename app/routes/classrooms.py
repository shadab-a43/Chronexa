
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.classroom import (
    ClassroomCreate,
    ClassroomResponse,
    ClassroomUpdate,
)
from app.services import classroom_service


router = APIRouter(
    prefix="/api/classrooms",
    tags=["Classrooms"],
)


@router.get("/", response_model=list[ClassroomResponse])
def list_classrooms(db: Session = Depends(get_db)):
    return classroom_service.get_classrooms(db)


@router.get("/{classroom_id}", response_model=ClassroomResponse)
def retrieve_classroom(
    classroom_id: int,
    db: Session = Depends(get_db),
):
    classroom = classroom_service.get_classroom(db, classroom_id)

    if classroom is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Classroom not found.",
        )

    return classroom


@router.post(
    "/",
    response_model=ClassroomResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_classroom(
    classroom_data: ClassroomCreate,
    db: Session = Depends(get_db),
):
    return classroom_service.create_classroom(db, classroom_data)


@router.put("/{classroom_id}", response_model=ClassroomResponse)
def update_classroom(
    classroom_id: int,
    classroom_data: ClassroomUpdate,
    db: Session = Depends(get_db),
):
    classroom = classroom_service.get_classroom(db, classroom_id)

    if classroom is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Classroom not found.",
        )

    return classroom_service.update_classroom(
        db,
        classroom,
        classroom_data,
    )


@router.delete(
    "/{classroom_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_classroom(
    classroom_id: int,
    db: Session = Depends(get_db),
):
    classroom = classroom_service.get_classroom(db, classroom_id)

    if classroom is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Classroom not found.",
        )

    classroom_service.delete_classroom(db, classroom)
    return None
