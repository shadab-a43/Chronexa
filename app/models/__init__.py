
from app.database.base import Base

from app.models.subject import Subject
from app.models.teacher import Teacher
from app.models.classroom import Classroom
from app.models.lecture import Lecture


__all__ = [
    "Base",
    "Subject",
    "Teacher",
    "Classroom",
    "Lecture",
]
