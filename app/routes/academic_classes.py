
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.dependencies.auth import require_role
from app.schemas.academic_class import (
    AcademicClassCreate,
    AcademicClassResponse,
    AcademicClassUpdate,
)
from app.services.academic_class_service import (
    create_academic_class,
    delete_academic_class,
    get_academic_class,
    get_academic_classes,
    update_academic_class,
)


router = APIRouter(
    prefix="/api/academic-classes",
    tags=["Academic Classes"],
)


@router.post(
    "/",
    response_model=AcademicClassResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_class(
    class_data: AcademicClassCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    academic_class, error = create_academic_class(
        db,
        class_data,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=error,
        )

    return academic_class


@router.get(
    "/",
    response_model=list[AcademicClassResponse],
)
def list_classes(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_role("admin", "student", "teacher")
    ),
):
    return get_academic_classes(db)


@router.get(
    "/{class_id}",
    response_model=AcademicClassResponse,
)
def retrieve_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_role("admin", "student", "teacher")
    ),
):
    academic_class = get_academic_class(db, class_id)

    if academic_class is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic class not found.",
        )

    return academic_class


@router.put(
    "/{class_id}",
    response_model=AcademicClassResponse,
)
def update_class(
    class_id: int,
    update_data: AcademicClassUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    academic_class = get_academic_class(db, class_id)

    if academic_class is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic class not found.",
        )

    updated_class, error = update_academic_class(
        db,
        academic_class,
        update_data,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=error,
        )

    return updated_class


@router.delete(
    "/{class_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin")),
):
    academic_class = get_academic_class(db, class_id)

    if academic_class is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic class not found.",
        )

    deleted, error = delete_academic_class(
        db,
        academic_class,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=error,
        )

    return None
