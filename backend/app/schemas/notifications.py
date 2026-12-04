from datetime import datetime
import re
from typing import Literal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from pydantic import BaseModel, Field, field_validator


def _validate_tz(v: str) -> str:
    try:
        ZoneInfo(v)
    except ZoneInfoNotFoundError as exc:
        raise ValueError(f"Invalid IANA timezone: {v}") from exc
    return v


def _validate_hhmm(v: str) -> str:
    if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", v):
        raise ValueError("Time must be in HH:MM 24-hour format")
    return v


class NotificationOut(BaseModel):
    id: str
    title: str
    message: str
    notification_type: str
    related_entity_type: str | None = None
    related_entity_id: str | None = None
    is_read: bool
    created_at: datetime
    read_at: datetime | None = None


class ReminderCreateV2(BaseModel):
    category: str = Field(default="Task", max_length=32)
    title: str = Field(min_length=1, max_length=200)
    subtitle: str = Field(default="", max_length=240)
    description: str = Field(default="", max_length=1000)
    due_label: str = Field(default="Upcoming", max_length=64)
    urgency: Literal["warning", "info", "proposed"] = "info"
    approved: bool = True
    reminder_datetime: datetime | None = None
    timezone: str = Field(default="Asia/Kolkata", max_length=64)
    recurrence: Literal["none", "daily", "weekly"] = "none"
    create_notification: bool = True

    _check_tz = field_validator("timezone")(_validate_tz)


class ReminderUpdateV2(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    reminder_datetime: datetime | None = None
    timezone: str | None = Field(default=None, max_length=64)
    recurrence: Literal["none", "daily", "weekly"] | None = None
    create_notification: bool | None = None

    @field_validator("timezone")
    @classmethod
    def check_opt_tz(cls, v: str | None) -> str | None:
        return _validate_tz(v) if v is not None else None


class ReminderOutV2(BaseModel):
    id: str
    category: str
    title: str
    subtitle: str
    description: str
    due_label: str
    urgency: str
    approved: bool
    reminder_datetime: datetime | None = None
    timezone: str
    recurrence: str
    status: str
    create_notification: bool
    last_sent_at: datetime | None = None
    next_run_at: datetime | None = None


class NotificationPreferenceOut(BaseModel):
    enabled: bool
    assignment_enabled: bool
    exam_enabled: bool
    study_session_enabled: bool
    career_milestone_enabled: bool
    personal_reminder_enabled: bool
    default_lead_time: int
    timezone: str
    quiet_hours_enabled: bool
    quiet_hours_start: str
    quiet_hours_end: str
    voice_enabled: bool


class NotificationPreferenceUpdate(BaseModel):
    enabled: bool | None = None
    assignment_enabled: bool | None = None
    exam_enabled: bool | None = None
    study_session_enabled: bool | None = None
    career_milestone_enabled: bool | None = None
    personal_reminder_enabled: bool | None = None
    default_lead_time: Literal[60, 720, 1440] | None = None
    timezone: str | None = Field(default=None, max_length=64)
    quiet_hours_enabled: bool | None = None
    quiet_hours_start: str | None = None
    quiet_hours_end: str | None = None
    voice_enabled: bool | None = None

    @field_validator("timezone")
    @classmethod
    def check_opt_tz(cls, v: str | None) -> str | None:
        return _validate_tz(v) if v is not None else None

    @field_validator("quiet_hours_start", "quiet_hours_end")
    @classmethod
    def check_opt_hhmm(cls, v: str | None) -> str | None:
        return _validate_hhmm(v) if v is not None else None
