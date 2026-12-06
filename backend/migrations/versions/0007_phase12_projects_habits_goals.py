"""Phase 12 projects, habits, and goals fields

Revision ID: 0007_phase12_projects_habits_goals
Revises: 0006_phase11_reminders_notifications
Create Date: 2026-12-06
"""
from alembic import op
import sqlalchemy as sa

revision = "0007_phase12_projects_habits_goals"
down_revision = "0006_phase11_reminders_notifications"
branch_labels = None
depends_on = None


def _add_if_missing(inspector: sa.Inspector, table: str, col: sa.Column) -> None:
    cols = {c["name"] for c in inspector.get_columns(table)}
    if col.name not in cols:
        op.add_column(table, col)


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    _add_if_missing(inspector, "projects", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "projects", sa.Column("status", sa.String(24), nullable=False, server_default="in_progress"))
    _add_if_missing(inspector, "projects", sa.Column("target_date", sa.String(16), nullable=True))

    _add_if_missing(inspector, "habits", sa.Column("target_days", sa.Integer(), nullable=False, server_default="7"))
    _add_if_missing(inspector, "habits", sa.Column("completed_count", sa.Integer(), nullable=False, server_default="0"))

    _add_if_missing(inspector, "goals", sa.Column("status", sa.String(24), nullable=False, server_default="in_progress"))
    _add_if_missing(inspector, "goals", sa.Column("target_date", sa.String(16), nullable=True))


def _drop_if_present(inspector: sa.Inspector, table: str, col_name: str) -> None:
    cols = {c["name"] for c in inspector.get_columns(table)}
    if col_name in cols:
        with op.batch_alter_table(table) as batch_op:
            batch_op.drop_column(col_name)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    _drop_if_present(inspector, "goals", "target_date")
    _drop_if_present(inspector, "goals", "status")

    _drop_if_present(inspector, "habits", "completed_count")
    _drop_if_present(inspector, "habits", "target_days")

    _drop_if_present(inspector, "projects", "target_date")
    _drop_if_present(inspector, "projects", "status")
    _drop_if_present(inspector, "projects", "description")
