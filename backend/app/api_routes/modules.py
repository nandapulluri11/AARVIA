from datetime import datetime, timezone
import re
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models.entities import (
    Assignment,
    Exam,
    Goal,
    Habit,
    Memory,
    Project,
    Subject,
    Task,
    User,
)
from app.schemas.aarvia import (
    AssignmentCreate,
    ExamCreate,
    MemoryClearRequest,
    MemoryCreate,
    MemoryOut,
    MemoryUpdate,
    ProjectCreate,
    SubjectCreate,
    TaskCreate,
    TaskOut,
    TaskUpdate,
)

router = APIRouter(tags=["modules"])


def _get_owned_or_404(db: Session, model, item_id: str, user_id: str):
    item = db.get(model, item_id)
    if item is None or item.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
    return item


# ── Tasks (Personal Life & Dashboard) ────────────────────────────────────────


@router.get("/tasks", response_model=list[TaskOut])
def list_tasks(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(Task)
        .where(Task.user_id == current_user.id)
        .order_by(Task.created_at.desc())
        .offset(offset)
        .limit(limit)
    ).all()
    return [
        TaskOut(
            id=r.id,
            title=r.title,
            category=r.category,
            due_label=r.due_label,
            priority=r.priority,
            completed=r.completed,
            time_block=r.time_block,
        )
        for r in rows
    ]


@router.post("/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = Task(user_id=current_user.id, **payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return TaskOut(
        id=task.id,
        title=task.title,
        category=task.category,
        due_label=task.due_label,
        priority=task.priority,
        completed=task.completed,
        time_block=task.time_block,
    )


@router.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: str,
    payload: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = _get_owned_or_404(db, Task, task_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(task, k, v)
    db.commit()
    db.refresh(task)
    return TaskOut(
        id=task.id,
        title=task.title,
        category=task.category,
        due_label=task.due_label,
        priority=task.priority,
        completed=task.completed,
        time_block=task.time_block,
    )


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = _get_owned_or_404(db, Task, task_id, current_user.id)
    db.delete(task)
    db.commit()


# ── Study Hub (Subjects, Assignments, Exams) ─────────────────────────────────


@router.get("/studies/subjects")
def list_subjects(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Subject).where(Subject.user_id == current_user.id)).all()
    return [
        {"id": s.id, "code": s.code, "name": s.name, "credits": s.credits, "progress": s.progress, "status": s.status}
        for s in rows
    ]


@router.post("/studies/subjects", status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subj = Subject(user_id=current_user.id, **payload.model_dump())
    db.add(subj)
    db.commit()
    db.refresh(subj)
    return {"id": subj.id, "code": subj.code, "name": subj.name, "credits": subj.credits, "progress": subj.progress, "status": subj.status}


@router.get("/studies/assignments")
def list_assignments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Assignment).where(Assignment.user_id == current_user.id)).all()
    return [{"id": a.id, "title": a.title, "due_label": a.due_label, "completed": a.completed} for a in rows]


@router.post("/studies/assignments", status_code=status.HTTP_201_CREATED)
def create_assignment(
    payload: AssignmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = Assignment(user_id=current_user.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "title": item.title, "due_label": item.due_label, "completed": item.completed}


@router.get("/studies/exams")
def list_exams(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Exam).where(Exam.user_id == current_user.id)).all()
    return [
        {"id": e.id, "title": e.title, "date_time_label": e.date_time_label, "location": e.location, "days_left": e.days_left, "readiness": e.readiness}
        for e in rows
    ]


@router.post("/studies/exams", status_code=status.HTTP_201_CREATED)
def create_exam(
    payload: ExamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = Exam(user_id=current_user.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "title": item.title, "days_left": item.days_left}


# ── Personal Memory (Phase 3 & Phase 7 Lifecycle) ────────────────────────────

_SECRET_PATTERN = re.compile(r"(password\s*[:=]|api[_-]?key\s*[:=]|bearer\s+[a-z0-9._-]+|sk-[a-z0-9]{12,})", re.IGNORECASE)


def _memory_out(m: Memory) -> MemoryOut:
    return MemoryOut(
        id=m.id,
        title=m.title,
        category=m.category,
        content=m.content,
        used_by=m.used_by,
        status=m.status,
        source=m.source,
        enabled=m.enabled,
        created_at=m.created_at,
        updated_at=m.updated_at,
        approved_at=m.approved_at,
    )


def _validate_memory_content(content: str) -> None:
    if _SECRET_PATTERN.search(content):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords, API keys, and authentication secrets cannot be stored in Personal Memory.",
        )


@router.get("/memory", response_model=list[MemoryOut])
def list_memories(
    q: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Memory).where(Memory.user_id == current_user.id)
    if q:
        stmt = stmt.where(Memory.content.ilike(f"%{q}%"))
    rows = db.scalars(stmt.order_by(Memory.created_at.desc())).all()
    return [_memory_out(m) for m in rows]


@router.post("/memory", response_model=MemoryOut, status_code=status.HTTP_201_CREATED)
def create_memory(
    payload: MemoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.preferences and not current_user.preferences.memory_enabled:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Personal Memory is disabled in user preferences",
        )
    _validate_memory_content(payload.content)
    approved_at = datetime.now(timezone.utc) if payload.status == "approved" else None
    mem = Memory(
        user_id=current_user.id,
        title=payload.title,
        category=payload.category,
        content=payload.content,
        used_by=payload.used_by,
        status=payload.status,
        source=payload.source,
        enabled=payload.enabled if payload.status == "approved" else False,
        approved_at=approved_at,
    )
    db.add(mem)
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.patch("/memory/{memory_id}", response_model=MemoryOut)
def update_memory(
    memory_id: str,
    payload: MemoryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    if payload.content is not None:
        _validate_memory_content(payload.content)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(mem, k, v)
    if payload.enabled is False:
        mem.status = "disabled"
    elif payload.enabled is True and mem.status == "disabled":
        mem.status = "approved"
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.delete("/memory/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memory(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    db.delete(mem)
    db.commit()


# ── Phase 7 /memories Lifecycle Endpoints ────────────────────────────────────


@router.get("/memories", response_model=list[MemoryOut])
def list_memories_v2(
    q: str | None = None,
    category: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Memory).where(Memory.user_id == current_user.id)
    if category:
        stmt = stmt.where(Memory.category == category)
    if status_filter:
        stmt = stmt.where(Memory.status == status_filter)
    if q:
        stmt = stmt.where(Memory.content.ilike(f"%{q}%") | Memory.title.ilike(f"%{q}%"))
    rows = db.scalars(stmt.order_by(Memory.created_at.desc()).offset(offset).limit(limit)).all()
    return [_memory_out(m) for m in rows]


@router.post("/memories", response_model=MemoryOut, status_code=status.HTTP_201_CREATED)
def create_memory_v2(
    payload: MemoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.preferences and not current_user.preferences.memory_enabled:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Personal Memory is disabled in user preferences",
        )
    _validate_memory_content(payload.content)
    dup = db.scalar(
        select(Memory).where(Memory.user_id == current_user.id, Memory.content == payload.content)
    )
    if dup is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This memory already exists")

    approved_at = datetime.now(timezone.utc) if payload.status == "approved" else None
    mem = Memory(
        user_id=current_user.id,
        title=payload.title,
        category=payload.category,
        content=payload.content,
        used_by=payload.used_by,
        status=payload.status,
        source=payload.source,
        enabled=payload.enabled if payload.status == "approved" else False,
        approved_at=approved_at,
    )
    db.add(mem)
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.post("/memories/clear")
def clear_memories(
    payload: MemoryClearRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.confirm:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit confirmation (confirm=true) is required to clear all memories.",
        )
    res = db.execute(delete(Memory).where(Memory.user_id == current_user.id))
    db.commit()
    return {"cleared": res.rowcount or 0}


@router.get("/memories/{memory_id}", response_model=MemoryOut)
def get_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    return _memory_out(mem)


@router.patch("/memories/{memory_id}", response_model=MemoryOut)
def update_memory_v2(
    memory_id: str,
    payload: MemoryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_memory(memory_id, payload, current_user, db)


@router.delete("/memories/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_memory(memory_id, current_user, db)


@router.post("/memories/{memory_id}/approve", response_model=MemoryOut)
def approve_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    mem.status = "approved"
    mem.enabled = True
    mem.approved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.post("/memories/{memory_id}/reject", response_model=MemoryOut)
def reject_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    mem.status = "rejected"
    mem.enabled = False
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.post("/memories/{memory_id}/disable", response_model=MemoryOut)
def disable_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    mem.status = "disabled"
    mem.enabled = False
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


@router.post("/memories/{memory_id}/enable", response_model=MemoryOut)
def enable_memory_v2(
    memory_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mem = _get_owned_or_404(db, Memory, memory_id, current_user.id)
    if mem.status == "rejected":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Rejected memory cannot be enabled")
    mem.status = "approved"
    mem.enabled = True
    if mem.approved_at is None:
        mem.approved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(mem)
    return _memory_out(mem)


# ── Projects, Career, Habits & Goals ─────────────────────────────────────────


@router.get("/projects")
def list_projects(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Project).where(Project.user_id == current_user.id)).all()
    return [{"id": p.id, "name": p.name, "subtitle": p.subtitle, "progress": p.progress, "stack": p.stack} for p in rows]


@router.post("/projects", status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    proj = Project(user_id=current_user.id, **payload.model_dump())
    db.add(proj)
    db.commit()
    db.refresh(proj)
    return {"id": proj.id, "name": proj.name, "progress": proj.progress}


@router.get("/habits")
def list_habits(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Habit).where(Habit.user_id == current_user.id)).all()
    return [{"id": h.id, "name": h.name, "streak_days": h.streak_days, "completed_today": h.completed_today} for h in rows]


@router.get("/goals")
def list_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Goal).where(Goal.user_id == current_user.id)).all()
    return [{"id": g.id, "title": g.title, "progress": g.progress} for g in rows]
