
from datetime import datetime, time
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


LectureType = Literal["lecture", "lab", "tutorial"]

LectureDay = Literal[
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
]


class LectureBase(BaseModel):
    subject_id: int = Field(gt=0)
    teacher_id: int = Field(gt=0)
    classroom_id: int = Field(gt=0)

    day_of_week: LectureDay

    start_time: time
    end_time: time

    lecture_type: LectureType = "lecture"

    description: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("end_time")
    @classmethod
    def validate_end_time(cls, value: time, info):
        start_time = info.data.get("start_time")

        if start_time is not None and value <= start_time:
            raise ValueError(
                "Lecture end time must be after start time."
            )

        return value

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str | None):
        if value is not None:
            value = value.strip()
            return value or None

        return value


class LectureCreate(LectureBase):
    pass


class LectureUpdate(LectureBase):
    pass


class LectureResponse(LectureBase):
    model_config = ConfigDict(from_attributes=True)

    id: int

    created_at: datetime | None = None
    updated_at: datetime | None = None
