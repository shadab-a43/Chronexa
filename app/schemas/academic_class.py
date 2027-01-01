
import re
from typing import Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


def validate_academic_year_format(value: str) -> str:
    """Validate academic year formats such as 2026-27 or 2026-2027."""

    value = value.strip()

    if not re.fullmatch(r"\d{4}-\d{2,4}", value):
        raise ValueError(
            "Academic year must be in YYYY-YY or YYYY-YYYY format."
        )

    start_year, end_year = value.split("-")

    start = int(start_year)
    end = int(end_year)

    # Convert short year (e.g. 27) into full year (2027).
    if len(end_year) == 2:
        end = (start // 100) * 100 + end

        if end <= start:
            end += 100

    if end != start + 1:
        raise ValueError("Academic year must contain consecutive years.")

    return value


class AcademicClassBase(BaseModel):
    course_name: str = Field(
        min_length=2,
        max_length=150,
        examples=["B.Tech Computer Science"],
    )

    semester: int = Field(
        ge=1,
        le=12,
        examples=[3],
    )

    section: str = Field(
        min_length=1,
        max_length=20,
        examples=["A"],
    )

    academic_year: str = Field(
        min_length=7,
        max_length=9,
        examples=["2026-27"],
    )

    @field_validator("course_name", "section")
    @classmethod
    def validate_text_fields(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be blank.")

        return value

    @field_validator("academic_year")
    @classmethod
    def validate_academic_year(cls, value: str) -> str:
        return validate_academic_year_format(value)


class AcademicClassCreate(AcademicClassBase):
    pass


class AcademicClassUpdate(BaseModel):
    course_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    semester: int | None = Field(
        default=None,
        ge=1,
        le=12,
    )

    section: str | None = Field(
        default=None,
        min_length=1,
        max_length=20,
    )

    academic_year: str | None = Field(
        default=None,
        min_length=7,
        max_length=9,
    )

    @model_validator(mode="after")
    def validate_at_least_one_field(self) -> Self:
        if not self.model_fields_set:
            raise ValueError(
                "At least one field must be provided for update."
            )

        return self

    @field_validator("course_name", "section")
    @classmethod
    def validate_optional_text_fields(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be blank.")

        return value

    @field_validator("academic_year")
    @classmethod
    def validate_optional_academic_year(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return value

        return validate_academic_year_format(value)


class AcademicClassResponse(AcademicClassBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
