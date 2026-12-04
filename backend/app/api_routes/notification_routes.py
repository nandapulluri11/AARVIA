from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.integrations.scheduler import _get_or_create_pref
from app.models.entities import Notification, NotificationPreference, Reminder, User
from app.schemas.notifications import (
    NotificationOut,
    NotificationPreferenceOut,
    NotificationPreferenceUpdate,
    ReminderCreateV2,
    ReminderOutV2,
    ReminderUpdateV2,
)

router = APIRouter(tags=["notifications", "reminders"])


def _owned(db: Session, model, item_id: str, user_id: str):
    item = db.get(model, item_id)
    if item is None or item.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
    return item


def _notif_out(n: Notification) -> NotificationOut:
    return NotificationOut(
        id=n.id,
        title=n.title,
        message=n.message,
        notification_type=n.notification_type,
        related_entity_type=n.related_entity_type,
        related_entity_id=n.related_entity_id,
        is_read=n.is_read,
        created_at=n.created_at,
        read_at=n.read_at,
    )


def _rem_out(r: Reminder) -> ReminderOutV2:
    return ReminderOutV2(
        id=r.id,
        category=r.category,
        title=r.title,
        subtitle=r.subtitle,
        description=r.description,
        due_label=r.due_label,
        urgency=r.urgency,
        approved=r.approved,
        reminder_datetime=r.reminder_datetime,
        timezone=r.timezone,
        recurrence=r.recurrence,
        status=r.status,
        create_notification=r.create_notification,
        last_sent_at=r.last_sent_at,
        next_run_at=r.next_run_at,
    )


def _pref_out(p: NotificationPreference) -> NotificationPreferenceOut:
    return NotificationPreferenceOut(
        enabled=p.enabled,
        assignment_enabled=p.assignment_enabled,
        exam_enabled=p.exam_enabled,
        study_session_enabled=p.study_session_enabled,
        career_milestone_enabled=p.career_milestone_enabled,
        personal_reminder_enabled=p.personal_reminder_enabled,
        default_lead_time=p.default_lead_time,
        timezone=p.timezone,
        quiet_hours_enabled=p.quiet_hours_enabled,
        quiet_hours_start=p.quiet_hours_start,
        quiet_hours_end=p.quiet_hours_end,
        voice_enabled=p.voice_enabled,
    )


# ── Notifications ────────────────────────────────────────────────────────────


@router.get("/notifications", response_model=list[NotificationOut])
def list_notifications(
    notification_type: str | None = None,
    is_read: bool | None = None,
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Notification).where(Notification.user_id == current_user.id)
    if notification_type:
        stmt = stmt.where(Notification.notification_type == notification_type)
    if is_read is not None:
        stmt = stmt.where(Notification.is_read.is_(is_read))
    rows = db.scalars(stmt.order_by(Notification.created_at.desc()).limit(limit)).all()
    return [_notif_out(n) for n in rows]


@router.get("/notifications/unread-count")
def unread_notification_count(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    count = db.scalar(
        select(func.count(Notification.id)).where(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False),
        )
    )
    return {"unread_count": int(count or 0)}


@router.patch("/notifications/{notification_id}/read", response_model=NotificationOut)
def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    n = _owned(db, Notification, notification_id, current_user.id)
    n.is_read = True
    if n.read_at is None:
        n.read_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(n)
    return _notif_out(n)


@router.post("/notifications/mark-all-read")
def mark_all_notifications_read(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    rows = db.scalars(
        select(Notification).where(Notification.user_id == current_user.id, Notification.is_read.is_(False))
    ).all()
    for n in rows:
        n.is_read = True
        n.read_at = now
    db.commit()
    return {"marked_read": len(rows)}


@router.delete("/notifications/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    n = _owned(db, Notification, notification_id, current_user.id)
    db.delete(n)
    db.commit()


# ── Reminders ────────────────────────────────────────────────────────────────


@router.get("/reminders", response_model=list[ReminderOutV2])
def list_reminders(
    status_filter: str | None = Query(default=None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(Reminder).where(Reminder.user_id == current_user.id)
    if status_filter:
        stmt = stmt.where(Reminder.status == status_filter)
    rows = db.scalars(stmt.order_by(Reminder.created_at.desc())).all()
    return [_rem_out(r) for r in rows]


@router.post("/reminders", response_model=ReminderOutV2, status_code=status.HTTP_201_CREATED)
def create_reminder(
    payload: ReminderCreateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    next_run = payload.reminder_datetime
    if next_run is not None and next_run.tzinfo is None:
        next_run = next_run.replace(tzinfo=timezone.utc)
    rem = Reminder(
        user_id=current_user.id,
        next_run_at=next_run,
        status="scheduled",
        **payload.model_dump(),
    )
    db.add(rem)
    db.commit()
    db.refresh(rem)
    return _rem_out(rem)


@router.get("/reminders/{reminder_id}", response_model=ReminderOutV2)
def get_reminder(
    reminder_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _rem_out(_owned(db, Reminder, reminder_id, current_user.id))


@router.patch("/reminders/{reminder_id}", response_model=ReminderOutV2)
def update_reminder(
    reminder_id: str,
    payload: ReminderUpdateV2,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rem = _owned(db, Reminder, reminder_id, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(rem, k, v)
    if payload.reminder_datetime is not None:
        nxt = payload.reminder_datetime
        rem.next_run_at = nxt.replace(tzinfo=timezone.utc) if nxt.tzinfo is None else nxt
    db.commit()
    db.refresh(rem)
    return _rem_out(rem)


@router.post("/reminders/{reminder_id}/cancel", response_model=ReminderOutV2)
def cancel_reminder(
    reminder_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rem = _owned(db, Reminder, reminder_id, current_user.id)
    rem.status = "cancelled"
    rem.next_run_at = None
    db.commit()
    db.refresh(rem)
    return _rem_out(rem)


@router.delete("/reminders/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(
    reminder_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rem = _owned(db, Reminder, reminder_id, current_user.id)
    db.delete(rem)
    db.commit()


# ── Notification Preferences ─────────────────────────────────────────────────


@router.get("/notification-preferences", response_model=NotificationPreferenceOut)
def get_notification_preferences(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = _get_or_create_pref(db, current_user.id)
    db.commit()
    db.refresh(pref)
    return _pref_out(pref)


@router.patch("/notification-preferences", response_model=NotificationPreferenceOut)
def update_notification_preferences(
    payload: NotificationPreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pref = _get_or_create_pref(db, current_user.id)
    for k, v in payload.model_dump(exclude_none=True).items():
        setattr(pref, k, v)
    db.commit()
    db.refresh(pref)
    return _pref_out(pref)


@router.post("/notification-preferences/reset", response_model=NotificationPreferenceOut)
def reset_notification_preferences(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = _get_or_create_pref(db, current_user.id)
    pref.enabled = True
    pref.assignment_enabled = True
    pref.exam_enabled = True
    pref.study_session_enabled = True
    pref.career_milestone_enabled = True
    pref.personal_reminder_enabled = True
    pref.default_lead_time = 60
    pref.timezone = "Asia/Kolkata"
    pref.quiet_hours_enabled = True
    pref.quiet_hours_start = "23:00"
    pref.quiet_hours_end = "07:00"
    pref.voice_enabled = True
    db.commit()
    db.refresh(pref)
    return _pref_out(pref)
