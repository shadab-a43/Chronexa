
from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Time,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Lecture(Base):
    __tablename__ = "lectures"

    __table_args__ = (
        CheckConstraint(
            "day_of_week IN ('Monday', 'Tuesday', 'Wednesday', "
            "'Thursday', 'Friday', 'Saturday', 'Sunday')",
            name="ck_lecture_day_of_week",
        ),
        CheckConstraint(
            "end_time > start_time",
            name="ck_lecture_end_after_start",
        ),
        CheckConstraint(
            "lecture_type IN ('lecture', 'lab', 'tutorial')",
            name="ck_lecture_type",
        ),
        Index(
            "ix_lecture_day_time",
            "day_of_week",
            "start_time",
            "end_time",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id", ondelete="RESTRICT"),
        nullable=False,
    )

    teacher_id: Mapped[int] = mapped_column(
        ForeignKey("teachers.id", ondelete="RESTRICT"),
        nullable=False,
    )

    classroom_id: Mapped[int] = mapped_column(
        ForeignKey("classrooms.id", ondelete="RESTRICT"),
        nullable=False,
    )

    academic_class_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "academic_classes.id",
            ondelete="RESTRICT",
        ),
        nullable=True,
    )

    day_of_week: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
    )

    start_time: Mapped[Time] = mapped_column(
        Time,
        nullable=False,
    )

    end_time: Mapped[Time] = mapped_column(
        Time,
        nullable=False,
    )

    lecture_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="lecture",
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
