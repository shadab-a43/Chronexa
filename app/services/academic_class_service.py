
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.academic_class import AcademicClass
from app.models.lecture import Lecture
from app.models.student_enrollment import StudentEnrollment
from app.schemas.academic_class import (
    AcademicClassCreate,
    AcademicClassUpdate,
)


def create_academic_class(
    db: Session,
    class_data: AcademicClassCreate,
) -> tuple[AcademicClass | None, str | None]:

    existing_class = db.scalar(
        select(AcademicClass).where(
            AcademicClass.course_name == class_data.course_name,
            AcademicClass.semester == class_data.semester,
            AcademicClass.section == class_data.section,
            AcademicClass.academic_year == class_data.academic_year,
        )
    )

    if existing_class:
        return None, (
            "This academic class already exists "
            "for the selected semester, section and year."
        )

    academic_class = AcademicClass(
        **class_data.model_dump()
    )

    try:
        db.add(academic_class)
        db.commit()
        db.refresh(academic_class)

    except IntegrityError:
        db.rollback()
        return None, "An academic class with these details already exists."

    return academic_class, None


def get_academic_classes(
    db: Session,
) -> list[AcademicClass]:

    return list(
        db.scalars(
            select(AcademicClass).order_by(
                AcademicClass.course_name,
                AcademicClass.semester,
                AcademicClass.section,
                AcademicClass.academic_year,
            )
        ).all()
    )


def get_academic_class(
    db: Session,
    class_id: int,
) -> AcademicClass | None:

    return db.get(AcademicClass, class_id)


def update_academic_class(
    db: Session,
    academic_class: AcademicClass,
    update_data: AcademicClassUpdate,
) -> tuple[AcademicClass | None, str | None]:

    changes = update_data.model_dump(exclude_unset=True)

    if not changes:
        return None, "At least one field must be provided."

    # Required database fields cannot be changed to NULL.
    if any(value is None for value in changes.values()):
        return None, "Required academic class fields cannot be null."

    updated_identity = {
        "course_name": changes.get(
            "course_name",
            academic_class.course_name,
        ),
        "semester": changes.get(
            "semester",
            academic_class.semester,
        ),
        "section": changes.get(
            "section",
            academic_class.section,
        ),
        "academic_year": changes.get(
            "academic_year",
            academic_class.academic_year,
        ),
    }

    duplicate = db.scalar(
        select(AcademicClass).where(
            AcademicClass.id != academic_class.id,
            AcademicClass.course_name == updated_identity["course_name"],
            AcademicClass.semester == updated_identity["semester"],
            AcademicClass.section == updated_identity["section"],
            AcademicClass.academic_year == updated_identity["academic_year"],
        )
    )

    if duplicate:
        return None, (
            "Another academic class with these details already exists."
        )

    for field, value in changes.items():
        setattr(academic_class, field, value)

    try:
        db.commit()
        db.refresh(academic_class)

    except IntegrityError:
        db.rollback()
        return None, "An academic class with these details already exists."

    return academic_class, None


def delete_academic_class(
    db: Session,
    academic_class: AcademicClass,
) -> tuple[bool, str | None]:

    linked_lecture = db.scalar(
        select(Lecture.id)
        .where(Lecture.academic_class_id == academic_class.id)
        .limit(1)
    )

    if linked_lecture is not None:
        return False, (
            "This academic class cannot be deleted because lectures "
            "are linked to it."
        )

    linked_enrollment = db.scalar(
        select(StudentEnrollment.id)
        .where(
            StudentEnrollment.academic_class_id == academic_class.id
        )
        .limit(1)
    )

    if linked_enrollment is not None:
        return False, (
            "This academic class cannot be deleted because students "
            "are enrolled in it."
        )

    db.delete(academic_class)
    db.commit()

    return True, None
