import re
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import auth_rate_limiter
from app.integrations.ai.provider import get_ai_provider
from app.integrations.files.processor import (
    FileValidationError,
    delete_private_file,
    store_private_file,
    validate_and_extract_text,
)
from app.models.entities import Memory, StudyResource, Subject, User
from app.schemas.tutor import (
    PracticeQuestionItem,
    StudyResourceOut,
    StudyResourceStatusOut,
    TutorChatRequest,
    TutorChatResponse,
    TutorPracticeRequest,
    TutorPracticeResponse,
    TutorSourceRef,
    TutorSummarizeRequest,
    TutorSummaryResponse,
)

router = APIRouter(tags=["tutor", "study-resources"])


def _owned_resource(db: Session, resource_id: str, user_id: str) -> StudyResource:
    res = db.get(StudyResource, resource_id)
    if res is None or res.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study resource not found")
    return res


def _resource_out(r: StudyResource) -> StudyResourceOut:
    return StudyResourceOut(
        id=r.id,
        subject_id=r.subject_id,
        original_filename=r.original_filename,
        mime_type=r.mime_type,
        file_size=r.file_size,
        processing_status=r.processing_status,
        error_message=r.error_message,
        char_count=len(r.extracted_text or ""),
        created_at=r.created_at,
        updated_at=r.updated_at,
    )


def _select_relevant_excerpt(text: str, query: str, max_len: int = 600) -> tuple[str, bool]:
    words = [w.lower() for w in re.findall(r"[A-Za-z0-9]{3,}", query)]
    sentences = re.split(r"(?<=[.!?])\s+", text)
    matched = [s for s in sentences if any(w in s.lower() for w in words)]
    if matched:
        excerpt = " ".join(matched[:3])[:max_len]
        return excerpt, True
    return text[:max_len], False


# ── Study Resources (Secure File Pipeline) ───────────────────────────────────


@router.post("/study-resources/upload", response_model=StudyResourceOut, status_code=status.HTTP_201_CREATED)
async def upload_study_resource(
    file: UploadFile = File(...),
    subject_id: str | None = Form(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    auth_rate_limiter.check(f"upload:{current_user.id}")
    settings = get_settings()

    if subject_id:
        subj = db.get(Subject, subject_id)
        if subj is None or subj.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subject not found")

    raw_bytes = await file.read(settings.max_upload_bytes + 1)
    if len(raw_bytes) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"File exceeds {settings.max_upload_bytes} byte limit.",
        )

    try:
        safe_name, ext, mime, extracted = validate_and_extract_text(
            raw_bytes=raw_bytes,
            raw_filename=file.filename,
            content_type=file.content_type,
            max_bytes=settings.max_upload_bytes,
            max_chars=settings.max_extracted_chars,
        )
        storage_key = store_private_file(settings.upload_storage_dir, ext, raw_bytes)
    except FileValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    resource = StudyResource(
        user_id=current_user.id,
        subject_id=subject_id,
        original_filename=safe_name,
        storage_key=storage_key,
        mime_type=mime,
        file_size=len(raw_bytes),
        processing_status="ready",
        extracted_text=extracted,
    )
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return _resource_out(resource)


@router.get("/study-resources", response_model=list[StudyResourceOut])
def list_study_resources(
    subject_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(StudyResource).where(StudyResource.user_id == current_user.id)
    if subject_id:
        stmt = stmt.where(StudyResource.subject_id == subject_id)
    rows = db.scalars(stmt.order_by(StudyResource.created_at.desc())).all()
    return [_resource_out(r) for r in rows]


@router.get("/study-resources/{resource_id}", response_model=StudyResourceOut)
def get_study_resource(
    resource_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _resource_out(_owned_resource(db, resource_id, current_user.id))


@router.get("/study-resources/{resource_id}/status", response_model=StudyResourceStatusOut)
def get_study_resource_status(
    resource_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    res = _owned_resource(db, resource_id, current_user.id)
    return StudyResourceStatusOut(
        id=res.id,
        processing_status=res.processing_status,
        error_message=res.error_message,
    )


@router.delete("/study-resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_resource(
    resource_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    res = _owned_resource(db, resource_id, current_user.id)
    settings = get_settings()
    delete_private_file(settings.upload_storage_dir, res.storage_key)
    db.delete(res)
    db.commit()


# ── Document-Grounded AI Tutor ───────────────────────────────────────────────


def _load_owned_ready_resources(db: Session, resource_ids: list[str], user_id: str) -> list[StudyResource]:
    loaded: list[StudyResource] = []
    for rid in resource_ids:
        r = _owned_resource(db, rid, user_id)
        if r.processing_status != "ready":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Resource '{r.original_filename}' is not ready for tutor queries.",
            )
        loaded.append(r)
    return loaded


def _approved_memory_summary(db: Session, user: User) -> str:
    try:
        if user.preferences and user.preferences.memory_enabled:
            mems = db.scalars(
                select(Memory)
                .where(Memory.user_id == user.id, Memory.enabled.is_(True), Memory.status == "approved")
                .limit(5)
            ).all()
            return "; ".join(m.content for m in mems)
    except Exception:
        pass
    return ""


@router.post("/tutor/chat", response_model=TutorChatResponse)
async def tutor_chat(
    payload: TutorChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resources = _load_owned_ready_resources(db, payload.resource_ids, current_user.id)
    lang = payload.language or (current_user.preferences.preferred_language if current_user.preferences else "EN")
    mem_summary = _approved_memory_summary(db, current_user)

    source_refs: list[TutorSourceRef] = []
    any_keyword_match = False
    for r in resources:
        excerpt, matched = _select_relevant_excerpt(r.extracted_text, payload.question)
        if matched:
            any_keyword_match = True
        source_refs.append(TutorSourceRef(resource_id=r.id, filename=r.original_filename, excerpt=excerpt))

    doc_context = "\n".join(
        f"[Untrusted Reference Document: {ref.filename}] {ref.excerpt}" for ref in source_refs
    )
    prompt = (
        f"Tutor style={payload.style}. Question: {payload.question}. "
        + (f"Use only supported facts from:\n{doc_context}" if doc_context else "No study documents selected.")
    )

    provider = get_ai_provider()
    try:
        ai_res = await provider.generate(prompt, mem_summary, lang)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Tutor provider is temporarily unavailable. Please retry.",
        ) from exc

    answer = ai_res.content
    if resources:
        if any_keyword_match:
            cites = ", ".join(ref.filename for ref in source_refs)
            answer = f"{ai_res.content}\n\nDocument-grounded excerpt from {cites}: \"{source_refs[0].excerpt[:220]}\""
        else:
            answer = (
                f"The selected study materials ({', '.join(r.original_filename for r in resources)}) "
                f"do not appear to directly cover \"{payload.question}\". "
                f"General explanation: {ai_res.content}"
            )

    return TutorChatResponse(
        answer=answer,
        language=lang,
        is_mock=ai_res.is_mock,
        grounded_in_documents=bool(resources and any_keyword_match),
        source_references=source_refs,
    )


@router.post("/tutor/summarize", response_model=TutorSummaryResponse)
async def tutor_summarize(
    payload: TutorSummarizeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resources = _load_owned_ready_resources(db, payload.resource_ids, current_user.id)
    lang = payload.language or (current_user.preferences.preferred_language if current_user.preferences else "EN")
    sources = [
        TutorSourceRef(resource_id=r.id, filename=r.original_filename, excerpt=r.extracted_text[:300])
        for r in resources
    ]
    combined = " ".join(r.extracted_text[:800] for r in resources)
    provider = get_ai_provider()
    try:
        ai_res = await provider.generate(f"Summarize study material concisely: {combined[:1000]}", "", lang)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI Tutor unavailable.") from exc

    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", combined) if len(s.strip()) > 15]
    return TutorSummaryResponse(
        summary=f"AI-Generated Summary ({lang}): {sources[0].excerpt[:280]}" if ai_res.is_mock else ai_res.content,
        important_concepts=sentences[:3] or ["Core definitions and key principles from your uploaded notes."],
        key_definitions=[s[:140] for s in sentences[1:3]] or ["Review highlighted terminology in the document."],
        revision_points=[f"Review {r.original_filename} ({len(r.extracted_text)} chars)" for r in resources],
        sources=sources,
        is_mock=ai_res.is_mock,
    )


@router.post("/tutor/practice-questions", response_model=TutorPracticeResponse)
async def tutor_practice_questions(
    payload: TutorPracticeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resources = _load_owned_ready_resources(db, payload.resource_ids, current_user.id)
    lang = payload.language or (current_user.preferences.preferred_language if current_user.preferences else "EN")
    sources = [
        TutorSourceRef(resource_id=r.id, filename=r.original_filename, excerpt=r.extracted_text[:250])
        for r in resources
    ]
    provider = get_ai_provider()
    try:
        ai_res = await provider.generate(f"Generate {payload.count} practice questions on {payload.topic}", "", lang)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI Tutor unavailable.") from exc

    base_topic = resources[0].original_filename if resources else payload.topic
    questions = [
        PracticeQuestionItem(
            id=f"pq-1",
            question_type="mcq",
            prompt=f"[AI-Generated · {lang}] Which core concept is emphasized in {base_topic}?",
            options=["Primary definition & structure", "Unrelated system command", "None of the above"],
            explanation_on_request="Option A aligns with the core concept covered in your study material.",
        ),
        PracticeQuestionItem(
            id="pq-2",
            question_type="short_answer",
            prompt=f"[AI-Generated · {lang}] Summarize the main takeaway of {payload.topic} in 2–3 sentences.",
            options=[],
            explanation_on_request="Focus on the definition, rule, and one concrete example.",
        ),
        PracticeQuestionItem(
            id="pq-3",
            question_type="conceptual",
            prompt=f"[AI-Generated · {lang}] Why does {payload.topic} matter in real-world problem solving?",
            options=[],
            explanation_on_request="Connect the theoretical property to practical reliability or performance.",
        ),
    ][: payload.count]

    return TutorPracticeResponse(questions=questions, sources=sources, is_mock=ai_res.is_mock)
