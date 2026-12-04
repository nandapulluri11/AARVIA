from datetime import date, datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models.entities import (
    Assignment,
    Exam,
    StudyPlan,
    StudySession,
    Subject,
    SyllabusTopic,
    User,
)
from app.schemas.study import (
    AssignmentCreateV2,
    AssignmentOutV2,
    AssignmentUpdateV2,
    ExamCreateV2,
    ExamOutV2,
    ExamUpdateV2,
    PlannedSessionItem,
    StudyPlanGenerateRequest,
    StudyPlanOut,
    StudyPlanUpdate,
    StudySessionCreate,
    StudySessionOut,
    StudySessionUpdate,
    SubjectCreateV2,
    SubjectOutV2,
    SubjectUpdateV2,
    TopicCreate,
    TopicOut,
    TopicUpdate,
)

router = APIRouter(tags=["study-hub"])


def _owned(db: Session, model, item_id: str, user_id: str):
    item = db.get(model, item_id)
    if item is None or item.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
    return item


def _verify_subject_ownership(db: Session, subject_id: str | None, user_id: str) -> Subject | None:
    if subject_id is None:
        return None
    return _owned(db, Subject, subject_id, user_id)


def _recalculate_subject_progress(db: Session, subject: Subject) -> None:
    topics = db.scalars(select(SyllabusTopic).where(SyllabusTopic.subject_id == subject.id)).all()
    if not topics:
        subject.progress = 0
    else:
        done = sum(1 for t in topics if t.status == "completed")
        subject.progress = round((done / len(topics)) * 100)
    subject.status = "on_track" if subject.progress >= 60 else ("warning" if subject.progress >= 30 else "behind")


def _subject_out(s: Subject) -> SubjectOutV2:
    return SubjectOutV2(
        id=s.id,
        code=s.code,
        name=s.name,
        description=s.description,
        semester=s.semester,
        academic_year=s.academic_year,
        color=s.color,
        credits=s.credits,
        progress=s.progress,
        status=s.status,
        archived=s.archived,
        created_at=s.created_at,
        updated_at=s.updated_at,
    )


def _topic_out(t: SyllabusTopic) -> TopicOut:
    return TopicOut(
        id=t.id,
        subject_id=t.subject_id,
        unit_name=t.unit_name,
        title=t.title,
        description=t.description,
        priority=t.priority,
        estimated_minutes=t.estimated_minutes,
        status=t.status,
        notes=t.notes,
        completed=t.completed,
        completed_at=t.completed_at,
    )


def _assignment_out(a: Assignment) -> AssignmentOutV2:
    now = datetime.now(timezone.utc)
    due = a.due_at
    if due is not None and due.tzinfo is None:
        due = due.replace(tzinfo=timezone.utc)
    overdue = bool(due is not None and due < now and a.status != "completed")
    return AssignmentOutV2(
        id=a.id,
        subject_id=a.subject_id,
        title=a.title,
        description=a.description,
        due_label=a.due_label,
        due_at=a.due_at,
        priority=a.priority,
        status=a.status,
        estimated_minutes=a.estimated_minutes,
        completed=a.completed,
        overdue=overdue,
        created_at=a.created_at,
        updated_at=a.updated_at,
    )


def _exam_days_left(exam_date_str: str | None, fallback: int) -> int:
    if not exam_date_str:
        return fallback
    try:
        return (date.fromisoformat(exam_date_str) - date.today()).days
    except ValueError:
        return fallback


def _exam_out(e: Exam) -> ExamOutV2:
    return ExamOutV2(
        id=e.id,
        subject_id=e.subject_id,
        title=e.title,
        exam_date=e.exam_date,
        start_time=e.start_time,
        end_time=e.end_time,
        date_time_label=e.date_time_label,
        location=e.location,
        exam_type=e.exam_type,
        syllabus_coverage=e.syllabus_coverage,
        preparation_status=e.preparation_status,
        notes=e.notes,
        days_left=_exam_days_left(e.exam_date, e.days_left),
        readiness=e.readiness,
    )


def _session_out(s: StudySession) -> StudySessionOut:
    return StudySessionOut(
        id=s.id,
        subject_id=s.subject_id,
        title=s.title,
        topic_ids=list(s.topic_ids_json or []),
        scheduled_date=s.scheduled_date,
        start_time=s.start_time,
        end_time=s.end_time,
        duration_minutes=s.duration_minutes,
        actual_duration=s.actual_duration,
        status=s.status,
        notes=s.notes,
    )


def _plan_out(p: StudyPlan, created_count: int = 0) -> StudyPlanOut:
    return StudyPlanOut(
        id=p.id,
        subject_id=p.subject_id,
        title=p.title,
        target_date=p.target_date,
        daily_minutes=p.daily_minutes,
        status=p.status,
        rationale=p.rationale,
        sessions=[PlannedSessionItem(**item) for item in (p.sessions_json or [])],
        approved_at=p.approved_at,
        created_session_count=created_count,
    )


# ── Subjects ─────────────────────────────────────────────────────────────────


@router.get("/subjects", response_model=list[SubjectOutV2])
def list_subjects_v2(
    include_archived: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Subject).where(Subject.user_id == current_user.id)
    if not include_archived:
        stmt = stmt.where(Subject.archived.is_(False))
    rows = db.scalars(stmt.order_by(Subject.created_at.desc())).all()
    return [_subject_out(s) for s in rows]


@router.post("/subjects", response_model=SubjectOutV2, status_code=status.HTTP_201_CREATED)
def create_subject_v2(
    payload: SubjectCreateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = Subject(user_id=current_user.id, **payload.model_dump())
    db.add(subj)
    db.commit()
    db.refresh(subj)
    return _subject_out(subj)


@router.get("/subjects/{subject_id}", response_model=SubjectOutV2)
def get_subject_v2(
    subject_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _subject_out(_owned(db, Subject, subject_id, current_user.id))


@router.patch("/subjects/{subject_id}", response_model=SubjectOutV2)
def update_subject_v2(
    subject_id: str,
    payload: SubjectUpdateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = _owned(db, Subject, subject_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(subj, k, v)
    db.commit()
    db.refresh(subj)
    return _subject_out(subj)


@router.delete("/subjects/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject_v2(
    subject_id: str,
    force: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = _owned(db, Subject, subject_id, current_user.id)
    has_work = (
        db.scalar(select(Assignment.id).where(Assignment.subject_id == subj.id).limit(1)) is not None
        or db.scalar(select(Exam.id).where(Exam.subject_id == subj.id).limit(1)) is not None
    )
    if has_work and not force:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Subject has linked assignments or exams. Archive it or pass force=true to delete.",
        )
    db.delete(subj)
    db.commit()


# ── Syllabus Topics ──────────────────────────────────────────────────────────


@router.get("/subjects/{subject_id}/topics", response_model=list[TopicOut])
def list_topics(
    subject_id: str,
    status_filter: str | None = Query(default=None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _owned(db, Subject, subject_id, current_user.id)
    stmt = select(SyllabusTopic).where(
        SyllabusTopic.subject_id == subject_id,
        SyllabusTopic.user_id == current_user.id,
    )
    if status_filter:
        stmt = stmt.where(SyllabusTopic.status == status_filter)
    rows = db.scalars(stmt.order_by(SyllabusTopic.unit_name, SyllabusTopic.created_at)).all()
    return [_topic_out(t) for t in rows]


@router.post("/subjects/{subject_id}/topics", response_model=TopicOut, status_code=status.HTTP_201_CREATED)
def create_topic(
    subject_id: str,
    payload: TopicCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = _owned(db, Subject, subject_id, current_user.id)
    topic = SyllabusTopic(user_id=current_user.id, subject_id=subj.id, **payload.model_dump())
    db.add(topic)
    db.flush()
    _recalculate_subject_progress(db, subj)
    db.commit()
    db.refresh(topic)
    return _topic_out(topic)


@router.patch("/topics/{topic_id}", response_model=TopicOut)
def update_topic(
    topic_id: str,
    payload: TopicUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = _owned(db, SyllabusTopic, topic_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(topic, k, v)
    if payload.status == "completed":
        topic.completed = True
        topic.completed_at = datetime.now(timezone.utc)
    elif payload.status is not None:
        topic.completed = False
        topic.completed_at = None
    db.flush()
    subj = db.get(Subject, topic.subject_id)
    if subj is not None:
        _recalculate_subject_progress(db, subj)
    db.commit()
    db.refresh(topic)
    return _topic_out(topic)


@router.delete("/topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_topic(
    topic_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = _owned(db, SyllabusTopic, topic_id, current_user.id)
    subj_id = topic.subject_id
    db.delete(topic)
    db.flush()
    subj = db.get(Subject, subj_id)
    if subj is not None:
        _recalculate_subject_progress(db, subj)
    db.commit()


# ── Assignments ──────────────────────────────────────────────────────────────


@router.get("/assignments", response_model=list[AssignmentOutV2])
def list_assignments_v2(
    subject_id: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Assignment).where(Assignment.user_id == current_user.id)
    if subject_id:
        stmt = stmt.where(Assignment.subject_id == subject_id)
    if status_filter:
        stmt = stmt.where(Assignment.status == status_filter)
    rows = db.scalars(stmt.order_by(Assignment.created_at.desc())).all()
    return [_assignment_out(a) for a in rows]


@router.post("/assignments", response_model=AssignmentOutV2, status_code=status.HTTP_201_CREATED)
def create_assignment_v2(
    payload: AssignmentCreateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _verify_subject_ownership(db, payload.subject_id, current_user.id)
    item = Assignment(user_id=current_user.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return _assignment_out(item)


@router.patch("/assignments/{assignment_id}", response_model=AssignmentOutV2)
def update_assignment_v2(
    assignment_id: str,
    payload: AssignmentUpdateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, Assignment, assignment_id, current_user.id)
    if payload.subject_id is not None:
        _verify_subject_ownership(db, payload.subject_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(item, k, v)
    if payload.status is not None:
        item.completed = payload.status == "completed"
    db.commit()
    db.refresh(item)
    return _assignment_out(item)


@router.delete("/assignments/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assignment_v2(
    assignment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, Assignment, assignment_id, current_user.id)
    db.delete(item)
    db.commit()


# ── Exams ────────────────────────────────────────────────────────────────────


@router.get("/exams", response_model=list[ExamOutV2])
def list_exams_v2(
    subject_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Exam).where(Exam.user_id == current_user.id)
    if subject_id:
        stmt = stmt.where(Exam.subject_id == subject_id)
    rows = db.scalars(stmt.order_by(Exam.created_at.desc())).all()
    return [_exam_out(e) for e in rows]


@router.post("/exams", response_model=ExamOutV2, status_code=status.HTTP_201_CREATED)
def create_exam_v2(
    payload: ExamCreateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _verify_subject_ownership(db, payload.subject_id, current_user.id)
    days_left = _exam_days_left(payload.exam_date, 7)
    item = Exam(
        user_id=current_user.id,
        date_time_label=f"{payload.exam_date} · {payload.start_time}",
        days_left=days_left,
        **payload.model_dump(),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _exam_out(item)


@router.patch("/exams/{exam_id}", response_model=ExamOutV2)
def update_exam_v2(
    exam_id: str,
    payload: ExamUpdateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, Exam, exam_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(item, k, v)
    if item.exam_date:
        item.date_time_label = f"{item.exam_date} · {item.start_time}"
        item.days_left = _exam_days_left(item.exam_date, item.days_left)
    db.commit()
    db.refresh(item)
    return _exam_out(item)


@router.delete("/exams/{exam_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exam_v2(
    exam_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, Exam, exam_id, current_user.id)
    db.delete(item)
    db.commit()


# ── Study Sessions ───────────────────────────────────────────────────────────


@router.get("/study-sessions", response_model=list[StudySessionOut])
def list_study_sessions(
    subject_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(StudySession).where(StudySession.user_id == current_user.id)
    if subject_id:
        stmt = stmt.where(StudySession.subject_id == subject_id)
    rows = db.scalars(stmt.order_by(StudySession.scheduled_date, StudySession.start_time)).all()
    return [_session_out(s) for s in rows]


@router.post("/study-sessions", response_model=StudySessionOut, status_code=status.HTTP_201_CREATED)
def create_study_session(
    payload: StudySessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _verify_subject_ownership(db, payload.subject_id, current_user.id)
    item = StudySession(
        user_id=current_user.id,
        subject_id=payload.subject_id,
        title=payload.title,
        topic_ids_json=payload.topic_ids,
        scheduled_label=f"{payload.scheduled_date} · {payload.start_time}",
        scheduled_date=payload.scheduled_date,
        start_time=payload.start_time,
        end_time=payload.end_time,
        duration_minutes=payload.duration_minutes,
        notes=payload.notes,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _session_out(item)


@router.patch("/study-sessions/{session_id}", response_model=StudySessionOut)
def update_study_session(
    session_id: str,
    payload: StudySessionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, StudySession, session_id, current_user.id)
    if item.status == "completed" and payload.status == "completed":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Study session is already completed")
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(item, k, v)
    item.scheduled_label = f"{item.scheduled_date} · {item.start_time}"
    db.commit()
    db.refresh(item)
    return _session_out(item)


@router.delete("/study-sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = _owned(db, StudySession, session_id, current_user.id)
    db.delete(item)
    db.commit()


# ── AI Study Plans (Preview & Idempotent Approval) ───────────────────────────


@router.get("/study-plans", response_model=list[StudyPlanOut])
def list_study_plans(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(StudyPlan).where(StudyPlan.user_id == current_user.id).order_by(StudyPlan.created_at.desc())
    ).all()
    return [_plan_out(p) for p in rows]


@router.post("/study-plans/generate", response_model=StudyPlanOut, status_code=status.HTTP_201_CREATED)
def generate_study_plan(
    payload: StudyPlanGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = _owned(db, Subject, payload.subject_id, current_user.id)
    target = date.fromisoformat(payload.target_date)
    today = date.today()
    if target < today:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Target date cannot be in the past")

    pending_topics = db.scalars(
        select(SyllabusTopic)
        .where(
            SyllabusTopic.subject_id == subj.id,
            SyllabusTopic.user_id == current_user.id,
            SyllabusTopic.status != "completed",
        )
        .order_by(SyllabusTopic.priority, SyllabusTopic.created_at)
    ).all()

    span_days = max(1, min((target - today).days + 1, 7))
    sessions: list[PlannedSessionItem] = []

    if pending_topics:
        for idx, topic in enumerate(pending_topics[: span_days - 1 or 1]):
            sched_date = (today + timedelta(days=idx)).isoformat()
            sessions.append(
                PlannedSessionItem(
                    title=f"{subj.code}: {topic.title}",
                    scheduled_date=sched_date,
                    start_time=payload.preferred_start_time,
                    end_time=payload.preferred_start_time,
                    duration_minutes=min(payload.daily_minutes, max(15, topic.estimated_minutes)),
                    is_revision=False,
                )
            )
    else:
        sessions.append(
            PlannedSessionItem(
                title=f"{subj.code}: Core Concept Review",
                scheduled_date=today.isoformat(),
                start_time=payload.preferred_start_time,
                end_time=payload.preferred_start_time,
                duration_minutes=payload.daily_minutes,
                is_revision=False,
            )
        )

    # Always include a dedicated revision session before/on target date
    rev_date = min(target, today + timedelta(days=len(sessions))).isoformat()
    sessions.append(
        PlannedSessionItem(
            title=f"{subj.code}: Practice & Revision",
            scheduled_date=rev_date,
            start_time=payload.preferred_start_time,
            end_time=payload.preferred_start_time,
            duration_minutes=payload.daily_minutes,
            is_revision=True,
        )
    )

    lang = current_user.preferences.preferred_language if current_user.preferences else "EN"
    rationale = (
        f"[{lang}] Prioritized {len(pending_topics)} pending topic(s) for {subj.code} ({subj.name}) "
        f"into {len(sessions)} non-overlapping {payload.daily_minutes}-min blocks ending with revision by {payload.target_date}."
    )

    plan = StudyPlan(
        user_id=current_user.id,
        subject_id=subj.id,
        title=f"{subj.code} Study Plan (by {payload.target_date})",
        target_date=payload.target_date,
        daily_minutes=payload.daily_minutes,
        status="pending_approval",
        rationale=rationale,
        sessions_json=[s.model_dump() for s in sessions],
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return _plan_out(plan)


@router.patch("/study-plans/{plan_id}", response_model=StudyPlanOut)
def update_study_plan(
    plan_id: str,
    payload: StudyPlanUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = _owned(db, StudyPlan, plan_id, current_user.id)
    if plan.status == "approved":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Approved study plan cannot be modified")
    if payload.title is not None:
        plan.title = payload.title
    if payload.target_date is not None:
        plan.target_date = payload.target_date
    if payload.status is not None:
        plan.status = payload.status
    if payload.sessions is not None:
        plan.sessions_json = [s.model_dump() for s in payload.sessions]
    db.commit()
    db.refresh(plan)
    return _plan_out(plan)


@router.post("/study-plans/{plan_id}/approve", response_model=StudyPlanOut)
def approve_study_plan(
    plan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = _owned(db, StudyPlan, plan_id, current_user.id)
    if plan.status == "rejected":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Rejected study plan cannot be approved")
    # Idempotent: do not create duplicate sessions on repeated approve requests
    if plan.status == "approved":
        return _plan_out(plan, created_count=0)

    created_count = 0
    for item in plan.sessions_json or []:
        sess = StudySession(
            user_id=current_user.id,
            subject_id=plan.subject_id,
            title=str(item.get("title", plan.title))[:200],
            scheduled_label=f"{item.get('scheduled_date', plan.target_date)} · {item.get('start_time', '18:00')}",
            scheduled_date=str(item.get("scheduled_date", plan.target_date)),
            start_time=str(item.get("start_time", "18:00")),
            end_time=str(item.get("end_time", "19:00")),
            duration_minutes=int(item.get("duration_minutes", plan.daily_minutes)),
            status="planned",
            notes="Created from approved AI Study Plan",
        )
        db.add(sess)
        created_count += 1

    plan.status = "approved"
    plan.approved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(plan)
    return _plan_out(plan, created_count=created_count)


@router.delete("/study-plans/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_plan(
    plan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = _owned(db, StudyPlan, plan_id, current_user.id)
    db.delete(plan)
    db.commit()
