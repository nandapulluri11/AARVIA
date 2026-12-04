from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class StudyResourceOut(BaseModel):
    id: str
    subject_id: str | None = None
    original_filename: str
    mime_type: str
    file_size: int
    processing_status: str
    error_message: str | None = None
    char_count: int
    created_at: datetime
    updated_at: datetime


class StudyResourceStatusOut(BaseModel):
    id: str
    processing_status: str
    error_message: str | None = None


class TutorSourceRef(BaseModel):
    resource_id: str
    filename: str
    excerpt: str


class TutorChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    subject_id: str | None = None
    resource_ids: list[str] = Field(default_factory=list, max_length=10)
    style: Literal["simple", "detailed", "step_by_step"] = "step_by_step"
    language: Literal["EN", "TE", "HI"] | None = None

    @field_validator("question")
    @classmethod
    def strip_question(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Question cannot be blank")
        return cleaned


class TutorChatResponse(BaseModel):
    answer: str
    language: str
    is_mock: bool
    is_ai_generated: bool = True
    grounded_in_documents: bool
    source_references: list[TutorSourceRef] = Field(default_factory=list)


class TutorSummarizeRequest(BaseModel):
    resource_ids: list[str] = Field(min_length=1, max_length=10)
    language: Literal["EN", "TE", "HI"] | None = None


class TutorSummaryResponse(BaseModel):
    summary: str
    important_concepts: list[str]
    key_definitions: list[str]
    revision_points: list[str]
    sources: list[TutorSourceRef]
    is_mock: bool
    is_ai_generated: bool = True


class TutorPracticeRequest(BaseModel):
    topic: str = Field(default="Uploaded Material", min_length=1, max_length=200)
    resource_ids: list[str] = Field(default_factory=list, max_length=10)
    count: int = Field(default=3, ge=1, le=5)
    language: Literal["EN", "TE", "HI"] | None = None


class PracticeQuestionItem(BaseModel):
    id: str
    question_type: Literal["mcq", "short_answer", "conceptual"]
    prompt: str
    options: list[str] = Field(default_factory=list)
    explanation_on_request: str


class TutorPracticeResponse(BaseModel):
    questions: list[PracticeQuestionItem]
    sources: list[TutorSourceRef]
    is_mock: bool
    is_ai_generated: bool = True
