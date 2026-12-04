from datetime import datetime
from typing import Literal
from pydantic import BaseModel, EmailStr, Field, field_validator


# ── Auth & User ──────────────────────────────────────────────────────────────


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=120)
    college: str = Field(default="", max_length=180)
    course: str = Field(default="B.Tech", max_length=120)
    branch: str = Field(default="CSE", max_length=120)
    academic_year: str = Field(default="3rd Year", max_length=40)
    semester: str = Field(default="Semester 5", max_length=40)
    preferred_language: Literal["EN", "TE", "HI"] = "EN"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1)
    new_password: str = Field(min_length=8, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=120)
    college: str | None = Field(default=None, max_length=180)
    course: str | None = Field(default=None, max_length=120)
    branch: str | None = Field(default=None, max_length=120)
    academic_year: str | None = Field(default=None, max_length=40)
    semester: str | None = Field(default=None, max_length=40)
    career_interests: list[str] | None = None


class PreferencesUpdate(BaseModel):
    preferred_language: Literal["EN", "TE", "HI"] | None = None
    timezone: str | None = Field(default=None, max_length=64)
    memory_enabled: bool | None = None
    notifications_enabled: bool | None = None
    quiet_hours_enabled: bool | None = None


class PreferencesOut(BaseModel):
    preferred_language: Literal["EN", "TE", "HI"]
    timezone: str
    memory_enabled: bool
    notifications_enabled: bool
    quiet_hours_enabled: bool


class UserMeResponse(BaseModel):
    id: str
    email: str
    full_name: str
    college: str
    course: str
    branch: str
    academic_year: str
    semester: str
    career_interests: list[str]
    preferred_language: str
    timezone: str
    memory_enabled: bool
    notifications_enabled: bool
    quiet_hours_enabled: bool


# ── Tasks, Subjects, Exams, Reminders, Memory ────────────────────────────────


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    category: str = Field(default="Personal", max_length=32)
    due_label: str = Field(default="Today", max_length=64)
    priority: Literal["high", "normal"] = "normal"
    time_block: str | None = Field(default=None, max_length=64)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    completed: bool | None = None
    priority: Literal["high", "normal"] | None = None
    due_label: str | None = Field(default=None, max_length=64)


class TaskOut(BaseModel):
    id: str
    title: str
    category: str
    due_label: str
    priority: str
    completed: bool
    time_block: str | None


class SubjectCreate(BaseModel):
    code: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=160)
    credits: int = Field(default=3, ge=1, le=10)
    progress: int = Field(default=0, ge=0, le=100)
    status: Literal["on_track", "warning", "behind"] = "on_track"


class AssignmentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subject_id: str | None = None
    due_label: str = Field(default="This week", max_length=64)


class ExamCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subject_id: str | None = None
    date_time_label: str = Field(min_length=1, max_length=64)
    location: str = Field(default="", max_length=80)
    days_left: int = Field(default=7, ge=0, le=365)
    readiness: int = Field(default=50, ge=0, le=100)


class ReminderCreate(BaseModel):
    category: str = Field(default="Task", max_length=32)
    title: str = Field(min_length=1, max_length=200)
    subtitle: str = Field(default="", max_length=240)
    due_label: str = Field(default="Upcoming", max_length=64)
    urgency: Literal["warning", "info", "proposed"] = "info"
    approved: bool = True


MEMORY_CATEGORIES = Literal[
    "Academic",
    "Learning",
    "Career",
    "Communication",
    "Profile",
    "Preferences",
]


class MemoryCreate(BaseModel):
    title: str = Field(default="Personal Memory", min_length=1, max_length=160)
    category: MEMORY_CATEGORIES = "Academic"
    content: str = Field(min_length=1, max_length=2000)
    used_by: str = Field(default="All AARVIA modules", max_length=120)
    status: Literal["pending_approval", "approved"] = "approved"
    source: Literal["user", "ai_proposal"] = "user"
    enabled: bool = True

    @field_validator("content", "title")
    @classmethod
    def strip_non_empty_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


class MemoryUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    category: MEMORY_CATEGORIES | None = None
    content: str | None = Field(default=None, min_length=1, max_length=2000)
    enabled: bool | None = None


class MemoryClearRequest(BaseModel):
    confirm: bool


class MemoryOut(BaseModel):
    id: str
    title: str
    category: str
    content: str
    used_by: str
    status: str
    source: str
    enabled: bool
    created_at: datetime
    updated_at: datetime
    approved_at: datetime | None = None


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    subtitle: str = Field(default="", max_length=200)
    progress: int = Field(default=0, ge=0, le=100)
    stack: list[str] = Field(default_factory=list)


class CareerGoalCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    target_timeline: str = Field(default="12 months", max_length=64)
    progress: int = Field(default=0, ge=0, le=100)


# ── AI Companion & Actions ───────────────────────────────────────────────────


class ConversationCreate(BaseModel):
    title: str = Field(default="New Conversation", min_length=1, max_length=200)


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=4000)

    @field_validator("content")
    @classmethod
    def strip_non_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Message content cannot be blank")
        return cleaned


class ActionProposalOut(BaseModel):
    id: str
    tool_name: str
    title: str
    arguments: dict
    state: str
    result_message: str | None = None


class MessageOut(BaseModel):
    id: str
    sender: str
    content: str
    is_mock: bool
    created_at: datetime
    action_proposal: ActionProposalOut | None = None


class ConversationOut(BaseModel):
    id: str
    title: str
    created_at: datetime
    messages: list[MessageOut] = Field(default_factory=list)
