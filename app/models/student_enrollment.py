
from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class StudentEnrollment(Base):
    __tablename__ = "student_enrollments"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            name="uq_student_enrollment_user",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    academic_class_id: Mapped[int] = mapped_column(
        ForeignKey("academic_classes.id", ondelete="RESTRICT"),
        nullable=False,
    )

    enrolled_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
