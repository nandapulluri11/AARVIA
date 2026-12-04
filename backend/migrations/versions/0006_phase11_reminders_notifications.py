"""Phase 11 reminders, notifications, and notification preferences

Revision ID: 0006_phase11_reminders_notifications
Revises: 0005_phase10_career_planning
Create Date: 2026-12-03
"""
from alembic import op
import sqlalchemy as sa

revision = "0006_phase11_reminders_notifications"
down_revision = "0005_phase10_career_planning"
branch_labels = None
depends_on = None


def _add_if_missing(inspector: sa.Inspector, table: str, col: sa.Column) -> None:
    cols = {c["name"] for c in inspector.get_columns(table)}
    if col.name not in cols:
        op.add_column(table, col)


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = inspector.get_table_names()

    _add_if_missing(inspector, "reminders", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "reminders", sa.Column("reminder_datetime", sa.DateTime(timezone=True), nullable=True))
    _add_if_missing(inspector, "reminders", sa.Column("timezone", sa.String(64), nullable=False, server_default="Asia/Kolkata"))
    _add_if_missing(inspector, "reminders", sa.Column("recurrence", sa.String(24), nullable=False, server_default="none"))
    _add_if_missing(inspector, "reminders", sa.Column("status", sa.String(24), nullable=False, server_default="scheduled"))
    _add_if_missing(inspector, "reminders", sa.Column("create_notification", sa.Boolean(), nullable=False, server_default=sa.true()))
    _add_if_missing(inspector, "reminders", sa.Column("last_sent_at", sa.DateTime(timezone=True), nullable=True))
    _add_if_missing(inspector, "reminders", sa.Column("next_run_at", sa.DateTime(timezone=True), nullable=True))

    _add_if_missing(inspector, "notifications", sa.Column("message", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "notifications", sa.Column("notification_type", sa.String(32), nullable=False, server_default="system"))
    _add_if_missing(inspector, "notifications", sa.Column("related_entity_type", sa.String(32), nullable=True))
    _add_if_missing(inspector, "notifications", sa.Column("related_entity_id", sa.String(36), nullable=True))
    _add_if_missing(inspector, "notifications", sa.Column("read_at", sa.DateTime(timezone=True), nullable=True))
    _add_if_missing(inspector, "notifications", sa.Column("deduplication_key", sa.String(180), nullable=True))

    if "notification_preferences" not in tables:
        op.create_table(
            "notification_preferences",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True),
            sa.Column("enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("assignment_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("exam_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("study_session_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("career_milestone_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("personal_reminder_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("default_lead_time", sa.Integer(), nullable=False, server_default="60"),
            sa.Column("timezone", sa.String(64), nullable=False, server_default="Asia/Kolkata"),
            sa.Column("quiet_hours_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("quiet_hours_start", sa.String(8), nullable=False, server_default="23:00"),
            sa.Column("quiet_hours_end", sa.String(8), nullable=False, server_default="07:00"),
            sa.Column("voice_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )


def downgrade() -> None:
    op.drop_table("notification_preferences")
