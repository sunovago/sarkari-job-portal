"""Create core domain tables for Phase 7.

Revision ID: 0002_core_domain_schema
Revises: 0001_initial_baseline
Create Date: 2026-12-05

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_core_domain_schema"
down_revision: str | None = "0001_initial_baseline"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "media_metadata",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("object_key", sa.String(length=512), nullable=False, unique=True),
        sa.Column("original_filename", sa.String(length=255), nullable=False),
        sa.Column("content_type", sa.String(length=120), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column("is_private", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "organizations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("name_hi", sa.String(length=200), nullable=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("short_name", sa.String(length=64), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("description_hi", sa.Text(), nullable=True),
        sa.Column("website_url", sa.String(length=500), nullable=True),
        sa.Column(
            "logo_media_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("media_metadata.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_organizations_slug", "organizations", ["slug"])
    op.create_index("ix_organizations_is_active", "organizations", ["is_active"])

    op.create_table(
        "departments",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("name_hi", sa.String(length=200), nullable=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("description_hi", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_departments_slug", "departments", ["slug"])
    op.create_index("ix_departments_organization_id", "departments", ["organization_id"])
    op.create_index("ix_departments_is_active", "departments", ["is_active"])

    op.create_table(
        "recruitment_boards",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("website_url", sa.String(length=500), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_recruitment_boards_slug", "recruitment_boards", ["slug"])

    op.create_table(
        "categories",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "parent_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("categories.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("category_type", sa.String(length=40), nullable=False),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("icon", sa.String(length=64), nullable=True),
        sa.Column("is_featured", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_categories_slug", "categories", ["slug"])
    op.create_index("ix_categories_category_type", "categories", ["category_type"])
    op.create_index("ix_categories_is_active", "categories", ["is_active"])

    op.create_table(
        "category_translations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "category_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("categories.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.UniqueConstraint("category_id", "language", name="uq_category_translations_cat_lang"),
    )

    op.create_table(
        "jobs",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "department_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("departments.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "recruitment_board_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("recruitment_boards.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "category_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("categories.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("category_code", sa.String(length=32), nullable=False, server_default="OTHER"),
        sa.Column("job_status", sa.String(length=32), nullable=False, server_default="UPCOMING"),
        sa.Column("total_vacancies", sa.Integer(), nullable=True),
        sa.Column("employment_type", sa.String(length=32), nullable=True),
        sa.Column("qualification", sa.String(length=160), nullable=True),
        sa.Column("state", sa.String(length=120), nullable=True),
        sa.Column("application_start_date", sa.Date(), nullable=True),
        sa.Column("application_end_date", sa.Date(), nullable=True),
        sa.Column("notification_date", sa.Date(), nullable=True),
        sa.Column("examination_date", sa.Date(), nullable=True),
        sa.Column("minimum_age", sa.Integer(), nullable=True),
        sa.Column("maximum_age", sa.Integer(), nullable=True),
        sa.Column("official_notification_url", sa.String(length=500), nullable=True),
        sa.Column("official_website_url", sa.String(length=500), nullable=True),
        sa.Column("apply_online_url", sa.String(length=500), nullable=True),
        sa.Column(
            "publication_status",
            sa.String(length=24),
            nullable=False,
            server_default="DRAFT",
        ),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_jobs_slug", "jobs", ["slug"])
    op.create_index(
        "ix_jobs_pub_status_published_at", "jobs", ["publication_status", "published_at"]
    )
    op.create_index("ix_jobs_organization_id", "jobs", ["organization_id"])
    op.create_index("ix_jobs_department_id", "jobs", ["department_id"])
    op.create_index("ix_jobs_category_id", "jobs", ["category_id"])
    op.create_index("ix_jobs_application_end_date", "jobs", ["application_end_date"])
    op.create_index("ix_jobs_state", "jobs", ["state"])
    op.create_index("ix_jobs_employment_type", "jobs", ["employment_type"])

    op.create_table(
        "job_translations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("short_description", sa.Text(), nullable=True),
        sa.Column("detailed_description", sa.Text(), nullable=True),
        sa.Column("eligibility", sa.JSON(), nullable=True),
        sa.Column("selection_process", sa.JSON(), nullable=True),
        sa.Column("exam_pattern", sa.JSON(), nullable=True),
        sa.Column("syllabus", sa.JSON(), nullable=True),
        sa.Column("important_instructions", sa.JSON(), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.UniqueConstraint("job_id", "language", name="uq_job_translations_job_lang"),
    )

    op.create_table(
        "job_fees",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("category_name", sa.String(length=100), nullable=False),
        sa.Column("amount", sa.Numeric(12, 2), nullable=False, server_default="0.00"),
        sa.Column("currency", sa.String(length=8), nullable=False, server_default="INR"),
        sa.Column("is_waived", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("payment_notes", sa.String(length=255), nullable=True),
    )

    op.create_table(
        "job_vacancies",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("post_name", sa.String(length=200), nullable=False),
        sa.Column("category_name", sa.String(length=100), nullable=True),
        sa.Column("state", sa.String(length=120), nullable=True),
        sa.Column("vacancy_count", sa.Integer(), nullable=False),
    )

    op.create_table(
        "job_documents",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("document_type", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=True),
        sa.Column("external_url", sa.String(length=500), nullable=True),
        sa.Column("language", sa.String(length=16), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "results",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("category_code", sa.String(length=32), nullable=False, server_default="OTHER"),
        sa.Column("examination_name", sa.String(length=255), nullable=False),
        sa.Column("examination_year", sa.Integer(), nullable=True),
        sa.Column("examination_stage", sa.String(length=120), nullable=True),
        sa.Column("result_type", sa.String(length=40), nullable=False),
        sa.Column("result_status", sa.String(length=32), nullable=False, server_default="UPCOMING"),
        sa.Column("examination_date", sa.Date(), nullable=True),
        sa.Column("result_url", sa.String(length=500), nullable=True),
        sa.Column("official_website_url", sa.String(length=500), nullable=True),
        sa.Column(
            "publication_status",
            sa.String(length=24),
            nullable=False,
            server_default="DRAFT",
        ),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_results_slug", "results", ["slug"])
    op.create_index(
        "ix_results_pub_status_published_at", "results", ["publication_status", "published_at"]
    )
    op.create_index("ix_results_examination_year", "results", ["examination_year"])

    op.create_table(
        "result_translations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "result_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("results.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("instructions", sa.JSON(), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.UniqueConstraint("result_id", "language", name="uq_result_translations_res_lang"),
    )

    op.create_table(
        "result_documents",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "result_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("results.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("document_type", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=True),
        sa.Column("external_url", sa.String(length=500), nullable=True),
        sa.Column("language", sa.String(length=16), nullable=True),
    )

    op.create_table(
        "result_cutoffs",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "result_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("results.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("category_name", sa.String(length=100), nullable=False),
        sa.Column("cutoff_value", sa.Numeric(10, 2), nullable=False),
        sa.Column("maximum_marks", sa.Numeric(10, 2), nullable=True),
        sa.Column("notes", sa.String(length=255), nullable=True),
    )

    op.create_table(
        "admit_cards",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("category_code", sa.String(length=32), nullable=False, server_default="OTHER"),
        sa.Column("examination_name", sa.String(length=255), nullable=False),
        sa.Column("examination_year", sa.Integer(), nullable=True),
        sa.Column("examination_stage", sa.String(length=120), nullable=True),
        sa.Column("release_date", sa.Date(), nullable=True),
        sa.Column("examination_date", sa.Date(), nullable=True),
        sa.Column(
            "admit_card_status",
            sa.String(length=32),
            nullable=False,
            server_default="UPCOMING",
        ),
        sa.Column("download_url", sa.String(length=500), nullable=True),
        sa.Column("official_website_url", sa.String(length=500), nullable=True),
        sa.Column(
            "publication_status",
            sa.String(length=24),
            nullable=False,
            server_default="DRAFT",
        ),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_admit_cards_slug", "admit_cards", ["slug"])
    op.create_index(
        "ix_admit_cards_pub_status_published_at",
        "admit_cards",
        ["publication_status", "published_at"],
    )

    op.create_table(
        "admit_card_translations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "admit_card_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("admit_cards.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("instructions", sa.JSON(), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.UniqueConstraint("admit_card_id", "language", name="uq_admit_card_translations_ac_lang"),
    )

    op.create_table(
        "answer_keys",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column(
            "job_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("jobs.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "organization_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("organizations.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("category_code", sa.String(length=32), nullable=False, server_default="OTHER"),
        sa.Column("examination_name", sa.String(length=255), nullable=False),
        sa.Column("examination_year", sa.Integer(), nullable=True),
        sa.Column("examination_stage", sa.String(length=120), nullable=True),
        sa.Column("answer_key_type", sa.String(length=40), nullable=False),
        sa.Column(
            "answer_key_status",
            sa.String(length=32),
            nullable=False,
            server_default="UPCOMING",
        ),
        sa.Column("examination_date", sa.Date(), nullable=True),
        sa.Column("provisional_release_date", sa.Date(), nullable=True),
        sa.Column("objection_start_date", sa.Date(), nullable=True),
        sa.Column("objection_end_date", sa.Date(), nullable=True),
        sa.Column("final_release_date", sa.Date(), nullable=True),
        sa.Column("download_url", sa.String(length=500), nullable=True),
        sa.Column("objection_url", sa.String(length=500), nullable=True),
        sa.Column("official_website_url", sa.String(length=500), nullable=True),
        sa.Column(
            "publication_status",
            sa.String(length=24),
            nullable=False,
            server_default="DRAFT",
        ),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_answer_keys_slug", "answer_keys", ["slug"])
    op.create_index(
        "ix_answer_keys_pub_status_published_at",
        "answer_keys",
        ["publication_status", "published_at"],
    )

    op.create_table(
        "answer_key_translations",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "answer_key_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("answer_keys.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("language", sa.String(length=5), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("instructions", sa.JSON(), nullable=True),
        sa.Column("seo_title", sa.String(length=255), nullable=True),
        sa.Column("seo_description", sa.String(length=500), nullable=True),
        sa.UniqueConstraint("answer_key_id", "language", name="uq_answer_key_translations_ak_lang"),
    )

    op.create_table(
        "answer_key_documents",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column(
            "answer_key_id",
            sa.Uuid(as_uuid=True),
            sa.ForeignKey("answer_keys.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("document_type", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=True),
        sa.Column("external_url", sa.String(length=500), nullable=True),
        sa.Column("language", sa.String(length=16), nullable=True),
    )

    op.create_table(
        "related_content",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True),
        sa.Column("source_type", sa.String(length=24), nullable=False),
        sa.Column("source_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("target_type", sa.String(length=24), nullable=False),
        sa.Column("target_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column(
            "relationship_type", sa.String(length=40), nullable=False, server_default="RELATED"
        ),
        sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
        sa.UniqueConstraint(
            "source_type",
            "source_id",
            "target_type",
            "target_id",
            name="uq_related_content_edge",
        ),
    )
    op.create_index("ix_related_content_source", "related_content", ["source_type", "source_id"])


def downgrade() -> None:
    op.drop_table("related_content")
    op.drop_table("answer_key_documents")
    op.drop_table("answer_key_translations")
    op.drop_table("answer_keys")
    op.drop_table("admit_card_translations")
    op.drop_table("admit_cards")
    op.drop_table("result_cutoffs")
    op.drop_table("result_documents")
    op.drop_table("result_translations")
    op.drop_table("results")
    op.drop_table("job_documents")
    op.drop_table("job_vacancies")
    op.drop_table("job_fees")
    op.drop_table("job_translations")
    op.drop_table("jobs")
    op.drop_table("category_translations")
    op.drop_table("categories")
    op.drop_table("recruitment_boards")
    op.drop_table("departments")
    op.drop_table("organizations")
    op.drop_table("media_metadata")
