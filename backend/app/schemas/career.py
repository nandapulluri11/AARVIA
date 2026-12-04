from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, Field, field_validator


def _opt_iso_date(v: str | None) -> str | None:
    if v is not None and v != "":
        date.fromisoformat(v)
    return v


class CareerProfileOut(BaseModel):
    interests: list[str]
    preferred_subjects: list[str]
    skills_have: list[str]
    skills_want: list[str]
    learning_style: str
    short_term_goal: str
    long_term_interests: str
    education_level: str
    preferred_industries: list[str]


class CareerProfileUpdate(BaseModel):
    interests: list[str] | None = None
    preferred_subjects: list[str] | None = None
    skills_have: list[str] | None = None
    skills_want: list[str] | None = None
    learning_style: str | None = Field(default=None, max_length=64)
    short_term_goal: str | None = Field(default=None, max_length=240)
    long_term_interests: str | None = Field(default=None, max_length=1500)
    education_level: str | None = Field(default=None, max_length=80)
    preferred_industries: list[str] | None = None


class CareerSkillCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(default="Technology", max_length=64)
    proficiency_level: Literal["beginner", "developing", "intermediate", "advanced"] = "beginner"
    wants_to_learn: bool = True
    linked_subject_id: str | None = None


class CareerSkillUpdate(BaseModel):
    category: str | None = Field(default=None, max_length=64)
    proficiency_level: Literal["beginner", "developing", "intermediate", "advanced"] | None = None
    wants_to_learn: bool | None = None
    linked_subject_id: str | None = None


class CareerSkillOut(BaseModel):
    id: str
    name: str
    category: str
    proficiency_level: str
    proficiency: int
    wants_to_learn: bool
    is_gap: bool
    self_assessed_note: str = "Self-assessed proficiency (not a formal certification)"
    linked_subject_id: str | None = None


class CareerGoalCreateV2(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=1500)
    career_identifier: str = Field(default="", max_length=80)
    motivation: str = Field(default="", max_length=1000)
    target_timeline: str = Field(default="12 months", max_length=64)
    target_date: str | None = Field(default=None, max_length=16)
    status: Literal["exploring", "planned", "in_progress", "paused", "completed"] = "exploring"
    linked_subject_ids: list[str] = Field(default_factory=list)

    _check_date = field_validator("target_date")(_opt_iso_date)


class CareerGoalUpdateV2(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=1500)
    motivation: str | None = Field(default=None, max_length=1000)
    target_timeline: str | None = Field(default=None, max_length=64)
    target_date: str | None = Field(default=None, max_length=16)
    status: Literal["exploring", "planned", "in_progress", "paused", "completed"] | None = None
    linked_subject_ids: list[str] | None = None

    _check_date = field_validator("target_date")(_opt_iso_date)


class CareerGoalOutV2(BaseModel):
    id: str
    title: str
    description: str
    career_identifier: str
    motivation: str
    target_timeline: str
    target_date: str | None = None
    status: str
    progress: int
    linked_subject_ids: list[str]
    created_at: datetime
    updated_at: datetime


class MilestoneCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=1000)
    sequence_number: int = Field(default=1, ge=1, le=50)
    target_date: str | None = Field(default=None, max_length=16)

    _check_date = field_validator("target_date")(_opt_iso_date)


class MilestoneUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    status: Literal["not_started", "in_progress", "completed"] | None = None
    target_date: str | None = Field(default=None, max_length=16)

    _check_date = field_validator("target_date")(_opt_iso_date)


class MilestoneOut(BaseModel):
    id: str
    roadmap_id: str
    title: str
    description: str
    sequence_number: int
    status: str
    target_date: str | None = None
    completed_at: datetime | None = None


class RoadmapStageItem(BaseModel):
    stage_number: int
    title: str
    suggested_effort: str
    activities: list[str]


class RoadmapGenerateRequest(BaseModel):
    career_goal_id: str | None = None
    career_id: str = Field(default="full-stack-developer", max_length=80)
    starting_level: Literal["beginner", "developing", "intermediate", "advanced"] = "beginner"
    linked_resource_ids: list[str] = Field(default_factory=list, max_length=10)


class RoadmapUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=1500)
    status: Literal["draft", "pending_approval", "rejected"] | None = None
    stages: list[RoadmapStageItem] | None = None


class RoadmapOut(BaseModel):
    id: str
    career_goal_id: str | None = None
    title: str
    description: str
    starting_level: str
    status: str
    stages: list[RoadmapStageItem]
    linked_resource_ids: list[str]
    generated_by: str
    approved_at: datetime | None = None
    milestones: list[MilestoneOut] = Field(default_factory=list)
    created_milestone_count: int = 0


class CareerGuidanceRequest(BaseModel):
    interests: list[str] = Field(default_factory=list, max_length=10)
    question: str = Field(default="Suggest suitable career paths and beginner steps", min_length=1, max_length=1000)


class CareerCompareRequest(BaseModel):
    career_ids: list[str] = Field(min_length=2, max_length=4)
