from datetime import datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.entities import (
    Assignment,
    Exam,
    Notification,
    NotificationPreference,
    Reminder,
    RoadmapMilestone,
    StudySession,
)


def is_in_quiet_hours(now_utc: datetime, tz_name: str, start_hhmm: str, end_hhmm: str) -> bool:
    try:
        local_dt = now_utc.astimezone(ZoneInfo(tz_name))
    except Exception:
        local_dt = now_utc
    sh, sm = (int(x) for x in start_hhmm.split(":"))
    eh, em = (int(x) for x in end_hhmm.split(":"))
    start_t = time(sh, sm)
    end_t = time(eh, em)
    cur_t = local_dt.time()
    if start_t <= end_t:
        return start_t <= cur_t < end_t
    # Wraps midnight (e.g., 23:00 -> 07:00)
    return cur_t >= start_t or cur_t < end_t


def _get_or_create_pref(db: Session, user_id: str) -> NotificationPreference:
    pref = db.scalar(select(NotificationPreference).where(NotificationPreference.user_id == user_id))
    if pref is None:
        pref = NotificationPreference(user_id=user_id)
        db.add(pref)
        db.flush()
    return pref


def _create_dedup_notification(
    db: Session,
    user_id: str,
    title: str,
    message: str,
    notification_type: str,
    dedup_key: str,
    related_entity_type: str | None = None,
    related_entity_id: str | None = None,
) -> bool:
    existing = db.scalar(
        select(Notification.id).where(
            Notification.user_id == user_id,
            Notification.deduplication_key == dedup_key,
        )
    )
    if existing is not None:
        return False
    db.add(
        Notification(
            user_id=user_id,
            title=title,
            message=message,
            notification_type=notification_type,
            related_entity_type=related_entity_type,
            related_entity_id=related_entity_id,
            deduplication_key=dedup_key,
            is_read=False,
        )
    )
    return True


def process_due_reminders(db: Session, now_utc: datetime | None = None) -> int:
    """Process due scheduled reminders safely with deduplication & recurrence."""
    now = now_utc or datetime.now(timezone.utc)
    stmt = (
        select(Reminder)
        .where(
            Reminder.status == "scheduled",
            Reminder.next_run_at.is_not(None),
            Reminder.next_run_at <= now,
        )
        .order_by(Reminder.next_run_at.asc())
    )
    if db.bind and db.bind.dialect.name == "postgresql":
        stmt = stmt.with_for_update(skip_locked=True)

    due_list = db.scalars(stmt).all()
    processed = 0
    for rem in due_list:
        pref = _get_or_create_pref(db, rem.user_id)
        if not pref.enabled or not pref.personal_reminder_enabled:
            continue
        if pref.quiet_hours_enabled and is_in_quiet_hours(now, pref.timezone, pref.quiet_hours_start, pref.quiet_hours_end):
            continue

        run_ts = rem.next_run_at or now
        if run_ts.tzinfo is None:
            run_ts = run_ts.replace(tzinfo=timezone.utc)
        dedup = f"rem:{rem.id}:{run_ts.isoformat()}"

        if rem.create_notification:
            _create_dedup_notification(
                db,
                user_id=rem.user_id,
                title=rem.title,
                message=rem.description or rem.subtitle or "Scheduled reminder",
                notification_type="personal_reminder",
                dedup_key=dedup,
                related_entity_type="reminder",
                related_entity_id=rem.id,
            )

        rem.last_sent_at = now
        if rem.recurrence == "daily":
            rem.next_run_at = run_ts + timedelta(days=1)
        elif rem.recurrence == "weekly":
            rem.next_run_at = run_ts + timedelta(weeks=1)
        else:
            rem.status = "sent"
            rem.next_run_at = None
        processed += 1

    db.commit()
    return processed


def sync_academic_and_career_reminders(db: Session, user_id: str, now_utc: datetime | None = None) -> int:
    """Generate deduplicated notifications for upcoming Study Hub & Career milestones within lead time."""
    now = now_utc or datetime.now(timezone.utc)
    pref = _get_or_create_pref(db, user_id)
    if not pref.enabled:
        return 0
    if pref.quiet_hours_enabled and is_in_quiet_hours(now, pref.timezone, pref.quiet_hours_start, pref.quiet_hours_end):
        return 0

    lead = timedelta(minutes=pref.default_lead_time)
    created = 0

    if pref.assignment_enabled:
        assignments = db.scalars(
            select(Assignment).where(Assignment.user_id == user_id, Assignment.completed.is_(False), Assignment.due_at.is_not(None))
        ).all()
        for a in assignments:
            due = a.due_at
            if due and due.tzinfo is None:
                due = due.replace(tzinfo=timezone.utc)
            if due and now <= due <= now + lead:
                if _create_dedup_notification(
                    db,
                    user_id,
                    f"Upcoming Assignment: {a.title}",
                    f"Due soon ({a.due_label}).",
                    "assignment",
                    f"asg:{a.id}:{pref.default_lead_time}",
                    "assignment",
                    a.id,
                ):
                    created += 1

    if pref.exam_enabled:
        exams = db.scalars(select(Exam).where(Exam.user_id == user_id)).all()
        for e in exams:
            if e.days_left <= max(1, pref.default_lead_time // 1440 + 1):
                if _create_dedup_notification(
                    db,
                    user_id,
                    f"Upcoming Exam: {e.title}",
                    f"Scheduled: {e.date_time_label}.",
                    "exam",
                    f"exam:{e.id}:{e.date_time_label}",
                    "exam",
                    e.id,
                ):
                    created += 1

    if pref.study_session_enabled:
        today_str = now.date().isoformat()
        sessions = db.scalars(
            select(StudySession).where(
                StudySession.user_id == user_id,
                StudySession.status == "planned",
                StudySession.scheduled_date == today_str,
            )
        ).all()
        for s in sessions:
            if _create_dedup_notification(
                db,
                user_id,
                f"Today's Study Session: {s.title}",
                f"Starts at {s.start_time} ({s.duration_minutes} min).",
                "study_session",
                f"ss:{s.id}:{s.scheduled_date}",
                "study_session",
                s.id,
            ):
                created += 1

    if pref.career_milestone_enabled:
        milestones = db.scalars(
            select(RoadmapMilestone).where(
                RoadmapMilestone.user_id == user_id,
                RoadmapMilestone.status != "completed",
                RoadmapMilestone.target_date.is_not(None),
            )
        ).all()
        for m in milestones:
            if m.target_date and m.target_date <= (now + lead).date().isoformat():
                if _create_dedup_notification(
                    db,
                    user_id,
                    f"Career Milestone: {m.title}",
                    f"Target date: {m.target_date}.",
                    "career_milestone",
                    f"ms:{m.id}:{m.target_date}",
                    "career_milestone",
                    m.id,
                ):
                    created += 1

    db.commit()
    return created


if __name__ == "__main__":
    with SessionLocal() as session:
        count = process_due_reminders(session)
        print(f"Processed {count} due reminder(s).")
