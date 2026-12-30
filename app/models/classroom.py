
from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Classroom(Base):
    __tablename__ = "classrooms"

    __table_args__ = (
        CheckConstraint(
            "capacity >= 1",
            name="ck_classroom_capacity_positive",
        ),
        CheckConstraint(
            "floor IS NULL OR floor >= 0",
            name="ck_classroom_floor_non_negative",
        ),
        CheckConstraint(
            "room_type IN ('classroom', 'lab', 'lecture_hall')",
            name="ck_classroom_room_type",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    building: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    floor: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    capacity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    room_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="classroom",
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
