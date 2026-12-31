
from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Integer,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class AcademicClass(Base):
    __tablename__ = "academic_classes"

    __table_args__ = (
        UniqueConstraint(
            "course_name",
            "semester",
            "section",
            "academic_year",
            name="uq_academic_class_identity",
        ),
        CheckConstraint(
            "semester >= 1 AND semester <= 12",
            name="ck_academic_class_semester_range",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    course_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    semester: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    section: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    academic_year: Mapped[str] = mapped_column(
        String(9),
        nullable=False,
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
