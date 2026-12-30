
from sqlalchemy.orm import Session

from app.models.classroom import Classroom
from app.models.lecture import Lecture
from app.models.subject import Subject
from app.models.teacher import Teacher
from app.schemas.lecture import LectureCreate, LectureUpdate


def get_lectures(db: Session) -> list[Lecture]:
    """Return all lectures in weekly timetable order."""

    return (
        db.query(Lecture)
        .order_by(
            Lecture.day_of_week,
            Lecture.start_time,
        )
        .all()
    )


def get_lecture(
    db: Session,
    lecture_id: int,
) -> Lecture | None:
    """Return a lecture by its ID."""

    return db.get(Lecture, lecture_id)


def check_references(
    db: Session,
    subject_id: int,
    teacher_id: int,
    classroom_id: int,
) -> None:
    """Ensure all linked academic records exist."""

    if db.get(Subject, subject_id) is None:
        raise ValueError("Selected subject does not exist.")

    if db.get(Teacher, teacher_id) is None:
        raise ValueError("Selected teacher does not exist.")

    if db.get(Classroom, classroom_id) is None:
        raise ValueError("Selected classroom does not exist.")


def check_schedule_conflict(
    db: Session,
    lecture_data: dict,
    exclude_lecture_id: int | None = None,
) -> None:
    """
    Prevent overlapping lectures for the same teacher
    or classroom on the same day.
    """

    query = db.query(Lecture).filter(
        Lecture.day_of_week == lecture_data["day_of_week"],
        Lecture.start_time < lecture_data["end_time"],
        Lecture.end_time > lecture_data["start_time"],
    )

    if exclude_lecture_id is not None:
        query = query.filter(
            Lecture.id != exclude_lecture_id
        )

    conflicts = query.all()

    for existing in conflicts:

        if existing.teacher_id == lecture_data["teacher_id"]:
            raise ValueError(
                "This teacher already has another lecture "
                "scheduled during the selected time."
            )

        if existing.classroom_id == lecture_data["classroom_id"]:
            raise ValueError(
                "This classroom is already occupied "
                "during the selected time."
            )


def create_lecture(
    db: Session,
    lecture_data: LectureCreate,
) -> Lecture:
    """Create a lecture after validating references and conflicts."""

    data = lecture_data.model_dump()

    check_references(
        db,
        data["subject_id"],
        data["teacher_id"],
        data["classroom_id"],
    )

    check_schedule_conflict(db, data)

    lecture = Lecture(**data)

    db.add(lecture)
    db.commit()
    db.refresh(lecture)

    return lecture


def update_lecture(
    db: Session,
    lecture_id: int,
    lecture_data: LectureUpdate,
) -> Lecture | None:
    """Update an existing lecture."""

    lecture = db.get(Lecture, lecture_id)

    if lecture is None:
        return None

    data = lecture_data.model_dump()

    check_references(
        db,
        data["subject_id"],
        data["teacher_id"],
        data["classroom_id"],
    )

    check_schedule_conflict(
        db,
        data,
        exclude_lecture_id=lecture_id,
    )

    for field, value in data.items():
        setattr(lecture, field, value)

    db.commit()
    db.refresh(lecture)

    return lecture


def delete_lecture(
    db: Session,
    lecture_id: int,
) -> bool:
    """Delete a lecture by its ID."""

    lecture = db.get(Lecture, lecture_id)

    if lecture is None:
        return False

    db.delete(lecture)
    db.commit()

    return True
