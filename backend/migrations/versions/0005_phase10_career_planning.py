"""Phase 10 career planning tables and extensions

Revision ID: 0005_phase10_career_planning
Revises: 0004_phase9_study_resources
Create Date: 2026-12-03
"""
from alembic import op
import sqlalchemy as sa

revision = "0005_phase10_career_planning"
down_revision = "0004_phase9_study_resources"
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

    if "career_profiles" not in tables:
        op.create_table(
            "career_profiles",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True),
            sa.Column("interests_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("preferred_subjects_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("skills_have_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("skills_want_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("learning_style", sa.String(64), nullable=False, server_default="Hands-on projects"),
            sa.Column("short_term_goal", sa.String(240), nullable=False, server_default=""),
            sa.Column("long_term_interests", sa.Text(), nullable=False, server_default=""),
            sa.Column("education_level", sa.String(80), nullable=False, server_default=""),
            sa.Column("preferred_industries_json", sa.JSON(), nullable=False, server_default="[]"),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )

    _add_if_missing(inspector, "career_goals", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "career_goals", sa.Column("career_identifier", sa.String(80), nullable=False, server_default=""))
    _add_if_missing(inspector, "career_goals", sa.Column("motivation", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "career_goals", sa.Column("target_date", sa.String(16), nullable=True))
    _add_if_missing(inspector, "career_goals", sa.Column("status", sa.String(24), nullable=False, server_default="exploring"))
    _add_if_missing(inspector, "career_goals", sa.Column("linked_subject_ids_json", sa.JSON(), nullable=False, server_default="[]"))
    _add_if_missing(inspector, "career_goals", sa.Column("linked_skill_ids_json", sa.JSON(), nullable=False, server_default="[]"))

    _add_if_missing(inspector, "user_skills", sa.Column("name", sa.String(120), nullable=False, server_default=""))
    _add_if_missing(inspector, "user_skills", sa.Column("category", sa.String(64), nullable=False, server_default="Technology"))
    _add_if_missing(inspector, "user_skills", sa.Column("proficiency_level", sa.String(24), nullable=False, server_default="beginner"))
    _add_if_missing(inspector, "user_skills", sa.Column("wants_to_learn", sa.Boolean(), nullable=False, server_default=sa.true()))
    _add_if_missing(inspector, "user_skills", sa.Column("linked_subject_id", sa.String(36), nullable=True))

    _add_if_missing(inspector, "learning_roadmaps", sa.Column("career_goal_id", sa.String(36), nullable=True))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("starting_level", sa.String(32), nullable=False, server_default="beginner"))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("stages_json", sa.JSON(), nullable=False, server_default="[]"))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("linked_resource_ids_json", sa.JSON(), nullable=False, server_default="[]"))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("generated_by", sa.String(32), nullable=False, server_default="ai"))
    _add_if_missing(inspector, "learning_roadmaps", sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True))

    if "roadmap_milestones" not in tables:
        op.create_table(
            "roadmap_milestones",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True),
            sa.Column("roadmap_id", sa.String(36), sa.ForeignKey("learning_roadmaps.id", ondelete="CASCADE"), nullable=False, index=True),
            sa.Column("title", sa.String(200), nullable=False),
            sa.Column("description", sa.Text(), nullable=False, server_default=""),
            sa.Column("sequence_number", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("status", sa.String(24), nullable=False, server_default="not_started", index=True),
            sa.Column("target_date", sa.String(16), nullable=True),
            sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )


def downgrade() -> None:
    op.drop_table("roadmap_milestones")
    op.drop_table("career_profiles")
