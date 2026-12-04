from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.core.security import (
    auth_rate_limiter,
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.entities import (
    Assignment,
    CareerGoal,
    Exam,
    Memory,
    Reminder,
    StudentProfile,
    Subject,
    Task,
    User,
    UserPreference,
)
from app.schemas.aarvia import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    PreferencesOut,
    PreferencesUpdate,
    ProfileUpdate,
    RegisterRequest,
    TokenResponse,
    UserMeResponse,
)

router = APIRouter(tags=["auth", "users", "dashboard"])


def _user_me_payload(user: User) -> UserMeResponse:
    p = user.profile
    pref = user.preferences
    return UserMeResponse(
        id=user.id,
        email=user.email,
        full_name=p.full_name if p else "",
        college=p.college if p else "",
        course=p.course if p else "B.Tech",
        branch=p.branch if p else "CSE",
        academic_year=p.academic_year if p else "3rd Year",
        semester=p.semester if p else "Semester 5",
        career_interests=p.career_interests if p else [],
        preferred_language=pref.preferred_language if pref else "EN",
        timezone=pref.timezone if pref else "Asia/Kolkata",
        memory_enabled=pref.memory_enabled if pref else True,
        notifications_enabled=pref.notifications_enabled if pref else True,
        quiet_hours_enabled=pref.quiet_hours_enabled if pref else True,
    )


@router.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    auth_rate_limiter.check(f"register:{client_ip}")

    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
    )
    user.profile = StudentProfile(
        full_name=payload.full_name,
        college=payload.college,
        course=payload.course,
        branch=payload.branch,
        academic_year=payload.academic_year,
        semester=payload.semester,
        career_interests=[],
    )
    user.preferences = UserPreference(preferred_language=payload.preferred_language)
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token)


@router.post("/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    auth_rate_limiter.check(f"login:{client_ip}")

    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token)


@router.post("/auth/forgot-password")
def forgot_password(_payload: ForgotPasswordRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    auth_rate_limiter.check(f"forgot:{client_ip}")
    # Never leak whether email exists; clearly report email delivery is not configured
    return {
        "accepted": True,
        "email_configured": False,
        "message": "If an account exists, a reset flow would be triggered (email delivery is not configured in development).",
    }


@router.post("/auth/change-password")
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    client_ip = request.client.host if request.client else "unknown"
    auth_rate_limiter.check(f"change_pw:{current_user.id}:{client_ip}")
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    current_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"status": "password_updated"}


@router.get("/users/me", response_model=UserMeResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return _user_me_payload(current_user)


@router.patch("/users/me", response_model=UserMeResponse)
def update_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    p = current_user.profile
    for field, val in payload.model_dump(exclude_none=True).items():
        setattr(p, field, val)
    db.commit()
    db.refresh(current_user)
    return _user_me_payload(current_user)


@router.patch("/users/me/preferences", response_model=UserMeResponse)
def update_preferences(
    payload: PreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pref = current_user.preferences
    for field, val in payload.model_dump(exclude_none=True).items():
        setattr(pref, field, val)
    db.commit()
    db.refresh(current_user)
    return _user_me_payload(current_user)


@router.get("/preferences", response_model=PreferencesOut)
def get_preferences_v2(current_user: User = Depends(get_current_user)):
    pref = current_user.preferences
    return PreferencesOut(
        preferred_language=(pref.preferred_language if pref else "EN"),
        timezone=pref.timezone if pref else "Asia/Kolkata",
        memory_enabled=pref.memory_enabled if pref else True,
        notifications_enabled=pref.notifications_enabled if pref else True,
        quiet_hours_enabled=pref.quiet_hours_enabled if pref else True,
    )


@router.patch("/preferences", response_model=PreferencesOut)
def update_preferences_v2(
    payload: PreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pref = current_user.preferences
    for field, val in payload.model_dump(exclude_none=True).items():
        setattr(pref, field, val)
    db.commit()
    db.refresh(current_user)
    return get_preferences_v2(current_user)


@router.get("/users/me/export")
def export_my_data(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tasks = db.scalars(select(Task).where(Task.user_id == current_user.id)).all()
    memories = db.scalars(select(Memory).where(Memory.user_id == current_user.id)).all()
    subjects = db.scalars(select(Subject).where(Subject.user_id == current_user.id)).all()
    return {
        "user": _user_me_payload(current_user).model_dump(),
        "tasks": [{"id": t.id, "title": t.title, "completed": t.completed} for t in tasks],
        "subjects": [{"id": s.id, "code": s.code, "progress": s.progress} for s in subjects],
        "memories": [{"id": m.id, "category": m.category, "content": m.content} for m in memories],
    }


@router.delete("/users/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.delete(current_user)
    db.commit()


@router.get("/dashboard/overview")
def dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subjects = db.scalars(select(Subject).where(Subject.user_id == current_user.id)).all()
    tasks = db.scalars(select(Task).where(Task.user_id == current_user.id)).all()
    assignments = db.scalars(
        select(Assignment).where(Assignment.user_id == current_user.id, Assignment.completed.is_(False))
    ).all()
    exams = db.scalars(select(Exam).where(Exam.user_id == current_user.id).order_by(Exam.days_left)).all()
    reminders = db.scalars(
        select(Reminder).where(Reminder.user_id == current_user.id, Reminder.approved.is_(True))
    ).all()
    career = db.scalar(select(CareerGoal).where(CareerGoal.user_id == current_user.id))

    avg_study = round(sum(s.progress for s in subjects) / len(subjects)) if subjects else 0

    return {
        "student": {
            "full_name": current_user.profile.full_name if current_user.profile else "",
            "semester": current_user.profile.semester if current_user.profile else "",
        },
        "metrics": {
            "study_progress": avg_study,
            "pending_assignments": len(assignments),
            "upcoming_exams": len(exams),
            "career_progress": career.progress if career else 0,
            "active_reminders": len(reminders),
        },
        "tasks": [
            {
                "id": t.id,
                "title": t.title,
                "category": t.category,
                "due_label": t.due_label,
                "priority": t.priority,
                "completed": t.completed,
                "time_block": t.time_block,
            }
            for t in tasks
        ],
        "exams": [
            {
                "id": e.id,
                "title": e.title,
                "date_time_label": e.date_time_label,
                "location": e.location,
                "days_left": e.days_left,
                "readiness": e.readiness,
            }
            for e in exams
        ],
        "subjects": [
            {"id": s.id, "code": s.code, "name": s.name, "progress": s.progress, "status": s.status}
            for s in subjects
        ],
    }
