
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.subject import Subject
from app.schemas.subject import SubjectCreate, SubjectUpdate


def get_subjects(db: Session) -> list[Subject]:
    statement = select(Subject).order_by(
        Subject.semester,
        Subject.name,
    )
    return list(db.scalars(statement).all())


def get_subject(db: Session, subject_id: int) -> Subject | None:
    return db.get(Subject, subject_id)


def create_subject(db: Session, subject_data: SubjectCreate) -> Subject:
    subject = Subject(**subject_data.model_dump())

    db.add(subject)
    db.commit()
    db.refresh(subject)

    return subject


def update_subject(
    db: Session,
    subject: Subject,
    subject_data: SubjectUpdate,
) -> Subject:
    update_data = subject_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(subject, field, value)

    db.commit()
    db.refresh(subject)

    return subject


def delete_subject(db: Session, subject: Subject) -> None:
    db.delete(subject)
    db.commit()
