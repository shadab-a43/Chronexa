
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.lecture import (
    LectureCreate,
    LectureResponse,
    LectureUpdate,
)
from app.services import lecture_service


router = APIRouter(
    prefix="/api/lectures",
    tags=["Lectures"],
)


@router.get(
    "/",
    response_model=list[LectureResponse],
)
def list_lectures(
    db: Session = Depends(get_db),
):
    return lecture_service.get_lectures(db)


@router.get(
    "/{lecture_id}",
    response_model=LectureResponse,
)
def retrieve_lecture(
    lecture_id: int,
    db: Session = Depends(get_db),
):
    lecture = lecture_service.get_lecture(db, lecture_id)

    if lecture is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lecture not found.",
        )

    return lecture


@router.post(
    "/",
    response_model=LectureResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_lecture(
    lecture_data: LectureCreate,
    db: Session = Depends(get_db),
):
    try:
        return lecture_service.create_lecture(db, lecture_data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.put(
    "/{lecture_id}",
    response_model=LectureResponse,
)
def update_existing_lecture(
    lecture_id: int,
    lecture_data: LectureUpdate,
    db: Session = Depends(get_db),
):
    try:
        lecture = lecture_service.update_lecture(
            db,
            lecture_id,
            lecture_data,
        )

        if lecture is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lecture not found.",
            )

        return lecture

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.delete(
    "/{lecture_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_existing_lecture(
    lecture_id: int,
    db: Session = Depends(get_db),
):
    deleted = lecture_service.delete_lecture(db, lecture_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lecture not found.",
        )

    return None
