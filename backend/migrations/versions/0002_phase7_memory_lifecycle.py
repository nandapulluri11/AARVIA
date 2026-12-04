"""Phase 7 memory lifecycle columns

Revision ID: 0002_phase7_memory_lifecycle
Revises: 0001_initial_schema
Create Date: 2026-12-03
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_phase7_memory_lifecycle"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_cols = {c["name"] for c in inspector.get_columns("memories")}
    existing_idx = {i["name"] for i in inspector.get_indexes("memories")}

    if "title" not in existing_cols:
        op.add_column("memories", sa.Column("title", sa.String(length=160), nullable=False, server_default="Personal Memory"))
    if "status" not in existing_cols:
        op.add_column("memories", sa.Column("status", sa.String(length=24), nullable=False, server_default="approved"))
    if "source" not in existing_cols:
        op.add_column("memories", sa.Column("source", sa.String(length=32), nullable=False, server_default="user"))
    if "approved_at" not in existing_cols:
        op.add_column("memories", sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True))
    if "ix_memories_category" not in existing_idx:
        op.create_index("ix_memories_category", "memories", ["category"])
    if "ix_memories_status" not in existing_idx:
        op.create_index("ix_memories_status", "memories", ["status"])


def downgrade() -> None:
    op.drop_index("ix_memories_status", table_name="memories")
    op.drop_index("ix_memories_category", table_name="memories")
    op.drop_column("memories", "approved_at")
    op.drop_column("memories", "source")
    op.drop_column("memories", "status")
    op.drop_column("memories", "title")
