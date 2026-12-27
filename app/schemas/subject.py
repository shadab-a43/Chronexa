
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from typing import Annotated


SubjectName = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=2, max_length=100),
]


SubjectCode = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=30),
]


class SubjectBase(BaseModel):
    name: SubjectName
    code: SubjectCode | None = None
    semester: int = Field(ge=1, le=12)
    credits: int | None = Field(default=None, ge=1)
    description: str | None = None


class SubjectCreate(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    name: SubjectName | None = None
    code: SubjectCode | None = None
    semester: int | None = Field(default=None, ge=1, le=12)
    credits: int | None = Field(default=None, ge=1)
    description: str | None = None


class SubjectResponse(SubjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
