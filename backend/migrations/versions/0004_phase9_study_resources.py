"""Phase 9 study_resources table for secure file pipeline

Revision ID: 0004_phase9_study_resources
Revises: 0003_phase8_study_management
Create Date: 2026-12-03
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_phase9_study_resources"
down_revision = "0003_phase8_study_management"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "study_resources" not in inspector.get_table_names():
        op.create_table(
            "study_resources",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True),
            sa.Column("subject_id", sa.String(36), sa.ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True, index=True),
            sa.Column("original_filename", sa.String(255), nullable=False),
            sa.Column("storage_key", sa.String(255), nullable=False),
            sa.Column("mime_type", sa.String(120), nullable=False),
            sa.Column("file_size", sa.Integer(), nullable=False),
            sa.Column("processing_status", sa.String(24), nullable=False, server_default="uploaded", index=True),
            sa.Column("error_message", sa.String(240), nullable=True),
            sa.Column("extracted_text", sa.Text(), nullable=False, server_default=""),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )


def downgrade() -> None:
    op.drop_table("study_resources")
