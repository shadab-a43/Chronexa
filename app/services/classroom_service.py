
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.classroom import Classroom
from app.schemas.classroom import ClassroomCreate, ClassroomUpdate


def get_classrooms(db: Session) -> list[Classroom]:
    statement = select(Classroom).order_by(Classroom.name.asc())
    return list(db.scalars(statement).all())


def get_classroom(db: Session, classroom_id: int) -> Classroom | None:
    return db.get(Classroom, classroom_id)


def create_classroom(
    db: Session,
    classroom_data: ClassroomCreate,
) -> Classroom:
    classroom = Classroom(**classroom_data.model_dump())

    db.add(classroom)
    db.commit()
    db.refresh(classroom)

    return classroom


def update_classroom(
    db: Session,
    classroom: Classroom,
    classroom_data: ClassroomUpdate,
) -> Classroom:
    update_data = classroom_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(classroom, field, value)

    db.commit()
    db.refresh(classroom)

    return classroom


def delete_classroom(
    db: Session,
    classroom: Classroom,
) -> None:
    db.delete(classroom)
    db.commit()
