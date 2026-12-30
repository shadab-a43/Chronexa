
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


RoomType = Literal["classroom", "lab", "lecture_hall"]


class ClassroomBase(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=100,
    )

    building: str | None = Field(
        default=None,
        max_length=100,
    )

    floor: int | None = Field(
        default=None,
        ge=0,
    )

    capacity: int = Field(
        ge=1,
    )

    room_type: RoomType = "classroom"

    description: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()

        if len(value) < 2:
            raise ValueError("Classroom name must contain at least 2 characters.")

        return value

    @field_validator("building", "description")
    @classmethod
    def clean_optional_text(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            return value or None

        return value


class ClassroomCreate(ClassroomBase):
    pass


class ClassroomUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )

    building: str | None = Field(
        default=None,
        max_length=100,
    )

    floor: int | None = Field(
        default=None,
        ge=0,
    )

    capacity: int | None = Field(
        default=None,
        ge=1,
    )

    room_type: RoomType | None = None

    description: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()

            if len(value) < 2:
                raise ValueError("Classroom name must contain at least 2 characters.")

        return value

    @field_validator("building", "description")
    @classmethod
    def clean_optional_text(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            return value or None

        return value


class ClassroomResponse(ClassroomBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
