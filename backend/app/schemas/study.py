from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, Field, field_validator


def _validate_iso_date(value: str) -> str:
    date.fromisoformat(value)
    return value


class SubjectCreateV2(BaseModel):
    code: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=1000)
    semester: str = Field(default="Semester 5", max_length=40)
    academic_year: str = Field(default="2026-27", max_length=40)
    color: str = Field(default="#06D6FF", max_length=24)
    credits: int = Field(default=3, ge=1, le=12)


class SubjectUpdateV2(BaseModel):
    code: str | None = Field(default=None, min_length=1, max_length=40)
    name: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=1000)
    semester: str | None = Field(default=None, max_length=40)
    academic_year: str | None = Field(default=None, max_length=40)
    color: str | None = Field(default=None, max_length=24)
    credits: int | None = Field(default=None, ge=1, le=12)
    archived: bool | None = None


class SubjectOutV2(BaseModel):
    id: str
    code: str
    name: str
    description: str
    semester: str
    academic_year: str
    color: str
    credits: int
    progress: int
    status: str
    archived: bool
    created_at: datetime
    updated_at: datetime


class TopicCreate(BaseModel):
    unit_name: str = Field(default="Unit 1", min_length=1, max_length=120)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=1000)
    priority: Literal["high", "medium", "low"] = "medium"
    estimated_minutes: int = Field(default=45, ge=5, le=600)
    notes: str = Field(default="", max_length=2000)


class TopicUpdate(BaseModel):
    unit_name: str | None = Field(default=None, min_length=1, max_length=120)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    priority: Literal["high", "medium", "low"] | None = None
    estimated_minutes: int | None = Field(default=None, ge=5, le=600)
    status: Literal["not_started", "in_progress", "completed"] | None = None
    notes: str | None = Field(default=None, max_length=2000)


class TopicOut(BaseModel):
    id: str
    subject_id: str
    unit_name: str
    title: str
    description: str
    priority: str
    estimated_minutes: int
    status: str
    notes: str
    completed: bool
    completed_at: datetime | None = None


class AssignmentCreateV2(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=1500)
    subject_id: str | None = None
    due_label: str = Field(default="This week", max_length=64)
    due_at: datetime | None = None
    priority: Literal["high", "normal", "low"] = "normal"
    estimated_minutes: int = Field(default=60, ge=5, le=1200)


class AssignmentUpdateV2(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1500)
    subject_id: str | None = None
    due_label: str | None = Field(default=None, max_length=64)
    due_at: datetime | None = None
    priority: Literal["high", "normal", "low"] | None = None
    status: Literal["not_started", "in_progress", "submitted", "completed"] | None = None
    estimated_minutes: int | None = Field(default=None, ge=5, le=1200)


class AssignmentOutV2(BaseModel):
    id: str
    subject_id: str | None = None
    title: str
    description: str
    due_label: str
    due_at: datetime | None = None
    priority: str
    status: str
    estimated_minutes: int
    completed: bool
    overdue: bool
    created_at: datetime
    updated_at: datetime


class ExamCreateV2(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subject_id: str | None = None
    exam_date: str = Field(min_length=10, max_length=16)
    start_time: str = Field(default="10:00", max_length=16)
    end_time: str = Field(default="", max_length=16)
    location: str = Field(default="", max_length=80)
    exam_type: str = Field(default="Midterm", max_length=32)
    syllabus_coverage: str = Field(default="", max_length=1000)
    notes: str = Field(default="", max_length=2000)

    _check_date = field_validator("exam_date")(_validate_iso_date)


class ExamUpdateV2(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    exam_date: str | None = Field(default=None, min_length=10, max_length=16)
    start_time: str | None = Field(default=None, max_length=16)
    end_time: str | None = Field(default=None, max_length=16)
    location: str | None = Field(default=None, max_length=80)
    preparation_status: Literal["not_started", "preparing", "ready"] | None = None
    notes: str | None = Field(default=None, max_length=2000)

    @field_validator("exam_date")
    @classmethod
    def check_optional_date(cls, v: str | None) -> str | None:
        return _validate_iso_date(v) if v is not None else None


class ExamOutV2(BaseModel):
    id: str
    subject_id: str | None = None
    title: str
    exam_date: str | None = None
    start_time: str
    end_time: str
    date_time_label: str
    location: str
    exam_type: str
    syllabus_coverage: str
    preparation_status: str
    notes: str
    days_left: int
    readiness: int


class StudySessionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subject_id: str | None = None
    topic_ids: list[str] = Field(default_factory=list)
    scheduled_date: str = Field(min_length=10, max_length=16)
    start_time: str = Field(default="18:00", max_length=16)
    end_time: str = Field(default="18:45", max_length=16)
    duration_minutes: int = Field(default=45, ge=10, le=360)
    notes: str = Field(default="", max_length=1000)

    _check_date = field_validator("scheduled_date")(_validate_iso_date)


class StudySessionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    scheduled_date: str | None = Field(default=None, min_length=10, max_length=16)
    start_time: str | None = Field(default=None, max_length=16)
    end_time: str | None = Field(default=None, max_length=16)
    duration_minutes: int | None = Field(default=None, ge=10, le=360)
    actual_duration: int | None = Field(default=None, ge=1, le=600)
    status: Literal["planned", "in_progress", "completed", "skipped"] | None = None
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("scheduled_date")
    @classmethod
    def check_optional_date(cls, v: str | None) -> str | None:
        return _validate_iso_date(v) if v is not None else None


class StudySessionOut(BaseModel):
    id: str
    subject_id: str | None = None
    title: str
    topic_ids: list[str]
    scheduled_date: str
    start_time: str
    end_time: str
    duration_minutes: int
    actual_duration: int | None = None
    status: str
    notes: str


class PlannedSessionItem(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    scheduled_date: str = Field(min_length=10, max_length=16)
    start_time: str = Field(default="18:00", max_length=16)
    end_time: str = Field(default="19:00", max_length=16)
    duration_minutes: int = Field(ge=15, le=360)
    is_revision: bool = False

    _check_date = field_validator("scheduled_date")(_validate_iso_date)


class StudyPlanGenerateRequest(BaseModel):
    subject_id: str
    target_date: str = Field(min_length=10, max_length=16)
    daily_minutes: int = Field(default=60, ge=15, le=480)
    preferred_start_time: str = Field(default="18:00", max_length=16)

    _check_date = field_validator("target_date")(_validate_iso_date)


class StudyPlanUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    target_date: str | None = Field(default=None, min_length=10, max_length=16)
    status: Literal["pending_approval", "rejected"] | None = None
    sessions: list[PlannedSessionItem] | None = None

    @field_validator("target_date")
    @classmethod
    def check_optional_date(cls, v: str | None) -> str | None:
        return _validate_iso_date(v) if v is not None else None


class StudyPlanOut(BaseModel):
    id: str
    subject_id: str | None = None
    title: str
    target_date: str
    daily_minutes: int
    status: str
    rationale: str
    sessions: list[PlannedSessionItem]
    approved_at: datetime | None = None
    created_session_count: int = 0
