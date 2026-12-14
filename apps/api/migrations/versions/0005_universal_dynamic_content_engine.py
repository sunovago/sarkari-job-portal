"""Add universal dynamic details engine tables.

Revision ID: 0005_dynamic_content_engine
Revises: 0004_advertisement_monetization
Create Date: 2026-12-06 08:55:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0005_dynamic_content_engine"
down_revision: str | None = "0004_advertisement_monetization"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

JSONType = sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql")


def upgrade() -> None:
    op.create_table(
        "content_types",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("code", sa.String(length=48), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("name_hi", sa.String(length=120), nullable=False),
        sa.Column("name_en", sa.String(length=120), nullable=False),
        sa.Column("description_hi", sa.Text(), nullable=True),
        sa.Column("description_en", sa.Text(), nullable=True),
        sa.Column("route_prefix", sa.String(length=64), nullable=False, server_default=""),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_types")),
        sa.UniqueConstraint("code", name=op.f("uq_content_types_code")),
        sa.UniqueConstraint("slug", name=op.f("uq_content_types_slug")),
    )
    op.create_index(op.f("ix_content_types_code"), "content_types", ["code"])
    op.create_index(op.f("ix_content_types_slug"), "content_types", ["slug"])
    op.create_index(op.f("ix_content_types_is_active"), "content_types", ["is_active"])

    op.create_table(
        "content_templates",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("code", sa.String(length=64), nullable=False),
        sa.Column("content_type_id", sa.Uuid(), nullable=False),
        sa.Column("name_hi", sa.String(length=160), nullable=False),
        sa.Column("name_en", sa.String(length=160), nullable=False),
        sa.Column("description_hi", sa.Text(), nullable=True),
        sa.Column("description_en", sa.Text(), nullable=True),
        sa.Column("default_sections", JSONType, nullable=False),
        sa.Column("is_system", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.ForeignKeyConstraint(
            ["content_type_id"],
            ["content_types.id"],
            name=op.f("fk_content_templates_content_type_id_content_types"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_templates")),
        sa.UniqueConstraint("code", name=op.f("uq_content_templates_code")),
    )
    op.create_index(op.f("ix_content_templates_code"), "content_templates", ["code"])
    op.create_index(
        op.f("ix_content_templates_content_type_id"), "content_templates", ["content_type_id"]
    )
    op.create_index(op.f("ix_content_templates_is_active"), "content_templates", ["is_active"])

    op.create_table(
        "content_section_presets",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("code", sa.String(length=64), nullable=False),
        sa.Column("section_type", sa.String(length=48), nullable=False),
        sa.Column("title_hi", sa.String(length=200), nullable=False),
        sa.Column("title_en", sa.String(length=200), nullable=False),
        sa.Column("default_payload_hi", JSONType, nullable=False),
        sa.Column("default_payload_en", JSONType, nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_section_presets")),
        sa.UniqueConstraint("code", name=op.f("uq_content_section_presets_code")),
    )
    op.create_index(op.f("ix_content_section_presets_code"), "content_section_presets", ["code"])
    op.create_index(
        op.f("ix_content_section_presets_section_type"),
        "content_section_presets",
        ["section_type"],
    )
    op.create_index(
        op.f("ix_content_section_presets_is_active"),
        "content_section_presets",
        ["is_active"],
    )

    op.create_table(
        "content_entries",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("content_type_id", sa.Uuid(), nullable=False),
        sa.Column("template_id", sa.Uuid(), nullable=True),
        sa.Column("slug", sa.String(length=160), nullable=False),
        sa.Column(
            "publication_status", sa.String(length=24), nullable=False, server_default="DRAFT"
        ),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("scheduled_publish_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("version", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("organization_id", sa.Uuid(), nullable=True),
        sa.Column("department_id", sa.Uuid(), nullable=True),
        sa.Column("recruitment_board_id", sa.Uuid(), nullable=True),
        sa.Column("category_id", sa.Uuid(), nullable=True),
        sa.Column("category_code", sa.String(length=32), nullable=False, server_default="OTHER"),
        sa.Column("application_status", sa.String(length=40), nullable=True),
        sa.Column("advertisement_number", sa.String(length=120), nullable=True),
        sa.Column("post_name", sa.String(length=200), nullable=True),
        sa.Column("total_vacancies", sa.Integer(), nullable=True),
        sa.Column("qualification_category", sa.String(length=120), nullable=True),
        sa.Column("employment_type", sa.String(length=40), nullable=True),
        sa.Column("job_location", sa.String(length=160), nullable=True),
        sa.Column("notification_date", sa.Date(), nullable=True),
        sa.Column("application_start_date", sa.Date(), nullable=True),
        sa.Column("application_end_date", sa.Date(), nullable=True),
        sa.Column("exam_date", sa.Date(), nullable=True),
        sa.Column("result_date", sa.Date(), nullable=True),
        sa.Column("official_source_url", sa.String(length=500), nullable=True),
        sa.Column("notification_number", sa.String(length=120), nullable=True),
        sa.Column("last_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("verified_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("verification_notes", sa.Text(), nullable=True),
        sa.Column("correction_history", JSONType, nullable=False),
        sa.Column("structured_data", JSONType, nullable=False),
        sa.Column("created_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("updated_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("reviewed_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("approved_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("review_note", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(
            ["content_type_id"],
            ["content_types.id"],
            name=op.f("fk_content_entries_content_type_id_content_types"),
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["template_id"],
            ["content_templates.id"],
            name=op.f("fk_content_entries_template_id_content_templates"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["organization_id"],
            ["organizations.id"],
            name=op.f("fk_content_entries_organization_id_organizations"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["department_id"],
            ["departments.id"],
            name=op.f("fk_content_entries_department_id_departments"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["recruitment_board_id"],
            ["recruitment_boards.id"],
            name=op.f("fk_content_entries_recruitment_board_id_recruitment_boards"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["categories.id"],
            name=op.f("fk_content_entries_category_id_categories"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["verified_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_entries_verified_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["created_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_entries_created_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["updated_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_entries_updated_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["reviewed_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_entries_reviewed_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["approved_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_entries_approved_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_entries")),
        sa.UniqueConstraint("slug", name=op.f("uq_content_entries_slug")),
    )
    op.create_index(op.f("ix_content_entries_slug"), "content_entries", ["slug"])
    op.create_index(
        "ix_content_entries_type_pub_status",
        "content_entries",
        ["content_type_id", "publication_status"],
    )
    op.create_index(
        "ix_content_entries_pub_status_published_at",
        "content_entries",
        ["publication_status", "published_at"],
    )

    op.create_table(
        "content_translations",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("content_entry_id", sa.Uuid(), nullable=False),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("short_description", sa.Text(), nullable=True),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column("localized_slug", sa.String(length=160), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_published", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("completeness_score", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(
            ["content_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_translations_content_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_translations")),
        sa.UniqueConstraint(
            "content_entry_id",
            "language",
            name="uq_content_translations_entry_lang",
        ),
    )
    op.create_index(
        op.f("ix_content_translations_content_entry_id"),
        "content_translations",
        ["content_entry_id"],
    )

    op.create_table(
        "content_sections",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("content_entry_id", sa.Uuid(), nullable=False),
        sa.Column("section_key", sa.String(length=80), nullable=False),
        sa.Column("section_type", sa.String(length=48), nullable=False),
        sa.Column("title_hi", sa.String(length=200), nullable=False),
        sa.Column("title_en", sa.String(length=200), nullable=False),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("payload_hi", JSONType, nullable=False),
        sa.Column("payload_en", JSONType, nullable=False),
        sa.ForeignKeyConstraint(
            ["content_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_sections_content_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_sections")),
    )
    op.create_index(
        "ix_content_sections_entry_sort",
        "content_sections",
        ["content_entry_id", "sort_order"],
    )

    op.create_table(
        "content_relations",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("source_entry_id", sa.Uuid(), nullable=False),
        sa.Column("target_entry_id", sa.Uuid(), nullable=False),
        sa.Column("relation_type", sa.String(length=48), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(
            ["source_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_relations_source_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["target_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_relations_target_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_relations")),
        sa.UniqueConstraint(
            "source_entry_id",
            "target_entry_id",
            "relation_type",
            name="uq_content_relations_src_tgt_type",
        ),
    )

    op.create_table(
        "content_revisions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("content_entry_id", sa.Uuid(), nullable=False),
        sa.Column("revision_number", sa.Integer(), nullable=False),
        sa.Column("version_at_revision", sa.Integer(), nullable=False),
        sa.Column("publication_status", sa.String(length=24), nullable=False),
        sa.Column("change_summary", sa.String(length=500), nullable=True),
        sa.Column("snapshot", JSONType, nullable=False),
        sa.Column("created_by_user_id", sa.Uuid(), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["content_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_revisions_content_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["created_by_user_id"],
            ["admin_users.id"],
            name=op.f("fk_content_revisions_created_by_user_id_admin_users"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_revisions")),
        sa.UniqueConstraint(
            "content_entry_id",
            "revision_number",
            name="uq_content_revisions_entry_num",
        ),
    )
    op.create_index(
        op.f("ix_content_revisions_content_entry_id"),
        "content_revisions",
        ["content_entry_id"],
    )

    op.create_table(
        "content_slug_history",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("content_entry_id", sa.Uuid(), nullable=False),
        sa.Column("old_slug", sa.String(length=160), nullable=False),
        sa.Column("new_slug", sa.String(length=160), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["content_entry_id"],
            ["content_entries.id"],
            name=op.f("fk_content_slug_history_content_entry_id_content_entries"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_content_slug_history")),
        sa.UniqueConstraint("old_slug", name=op.f("uq_content_slug_history_old_slug")),
    )
    op.create_index(
        op.f("ix_content_slug_history_old_slug"),
        "content_slug_history",
        ["old_slug"],
    )


def downgrade() -> None:
    op.drop_table("content_slug_history")
    op.drop_table("content_revisions")
    op.drop_table("content_relations")
    op.drop_table("content_sections")
    op.drop_table("content_translations")
    op.drop_table("content_entries")
    op.drop_table("content_section_presets")
    op.drop_table("content_templates")
    op.drop_table("content_types")
