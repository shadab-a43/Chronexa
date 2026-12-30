
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.teacher import Teacher
from app.schemas.teacher import TeacherCreate, TeacherUpdate


def get_teachers(db: Session) -> list[Teacher]:
    statement = select(Teacher).order_by(Teacher.name)
    return list(db.scalars(statement).all())


def get_teacher(db: Session, teacher_id: int) -> Teacher | None:
    return db.get(Teacher, teacher_id)


def create_teacher(db: Session, teacher_data: TeacherCreate) -> Teacher:
    teacher = Teacher(**teacher_data.model_dump())

    db.add(teacher)
    db.commit()
    db.refresh(teacher)

    return teacher


def update_teacher(
    db: Session,
    teacher: Teacher,
    teacher_data: TeacherUpdate,
) -> Teacher:
    update_data = teacher_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(teacher, field, value)

    db.commit()
    db.refresh(teacher)

    return teacher


def delete_teacher(db: Session, teacher: Teacher) -> None:
    db.delete(teacher)
    db.commit()
