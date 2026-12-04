"""Phase 8 study management and AI study plans

Revision ID: 0003_phase8_study_management
Revises: 0002_phase7_memory_lifecycle
Create Date: 2026-12-03
"""
from alembic import op
import sqlalchemy as sa

revision = "0003_phase8_study_management"
down_revision = "0002_phase7_memory_lifecycle"
branch_labels = None
depends_on = None


def _add_if_missing(inspector: sa.Inspector, table: str, col: sa.Column) -> None:
    cols = {c["name"] for c in inspector.get_columns(table)}
    if col.name not in cols:
        op.add_column(table, col)


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    _add_if_missing(inspector, "subjects", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "subjects", sa.Column("semester", sa.String(40), nullable=False, server_default="Semester 5"))
    _add_if_missing(inspector, "subjects", sa.Column("academic_year", sa.String(40), nullable=False, server_default="2026-27"))
    _add_if_missing(inspector, "subjects", sa.Column("color", sa.String(24), nullable=False, server_default="#06D6FF"))
    _add_if_missing(inspector, "subjects", sa.Column("archived", sa.Boolean(), nullable=False, server_default=sa.false()))

    _add_if_missing(inspector, "syllabus_topics", sa.Column("unit_name", sa.String(120), nullable=False, server_default="Unit 1"))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("priority", sa.String(16), nullable=False, server_default="medium"))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("estimated_minutes", sa.Integer(), nullable=False, server_default="45"))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("status", sa.String(24), nullable=False, server_default="not_started"))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("notes", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "syllabus_topics", sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True))

    _add_if_missing(inspector, "assignments", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "assignments", sa.Column("due_at", sa.DateTime(timezone=True), nullable=True))
    _add_if_missing(inspector, "assignments", sa.Column("priority", sa.String(16), nullable=False, server_default="normal"))
    _add_if_missing(inspector, "assignments", sa.Column("status", sa.String(24), nullable=False, server_default="not_started"))
    _add_if_missing(inspector, "assignments", sa.Column("estimated_minutes", sa.Integer(), nullable=False, server_default="60"))

    _add_if_missing(inspector, "exams", sa.Column("exam_date", sa.String(16), nullable=True))
    _add_if_missing(inspector, "exams", sa.Column("start_time", sa.String(16), nullable=False, server_default="10:00"))
    _add_if_missing(inspector, "exams", sa.Column("end_time", sa.String(16), nullable=False, server_default=""))
    _add_if_missing(inspector, "exams", sa.Column("exam_type", sa.String(32), nullable=False, server_default="Midterm"))
    _add_if_missing(inspector, "exams", sa.Column("syllabus_coverage", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "exams", sa.Column("preparation_status", sa.String(24), nullable=False, server_default="preparing"))
    _add_if_missing(inspector, "exams", sa.Column("notes", sa.Text(), nullable=False, server_default=""))

    _add_if_missing(inspector, "study_sessions", sa.Column("topic_ids_json", sa.JSON(), nullable=False, server_default="[]"))
    _add_if_missing(inspector, "study_sessions", sa.Column("scheduled_date", sa.String(16), nullable=False, server_default=""))
    _add_if_missing(inspector, "study_sessions", sa.Column("start_time", sa.String(16), nullable=False, server_default="18:00"))
    _add_if_missing(inspector, "study_sessions", sa.Column("end_time", sa.String(16), nullable=False, server_default="18:45"))
    _add_if_missing(inspector, "study_sessions", sa.Column("actual_duration", sa.Integer(), nullable=True))
    _add_if_missing(inspector, "study_sessions", sa.Column("status", sa.String(24), nullable=False, server_default="planned"))
    _add_if_missing(inspector, "study_sessions", sa.Column("notes", sa.Text(), nullable=False, server_default=""))

    if "study_plans" not in inspector.get_table_names():
        op.create_table(
            "study_plans",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True),
            sa.Column("subject_id", sa.String(36), sa.ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True),
            sa.Column("title", sa.String(200), nullable=False),
            sa.Column("target_date", sa.String(16), nullable=False),
            sa.Column("daily_minutes", sa.Integer(), nullable=False, server_default="60"),
            sa.Column("status", sa.String(24), nullable=False, server_default="pending_approval", index=True),
            sa.Column("rationale", sa.Text(), nullable=False, server_default=""),
            sa.Column("sessions_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )


def downgrade() -> None:
    op.drop_table("study_plans")
