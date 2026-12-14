"""Add advertisement placements, campaigns, creatives, events, and provider settings.

Revision ID: 0004_advertisement_monetization
Revises: 0003_admin_cms_rbac_audit
Create Date: 2026-12-05 21:45:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "0004_advertisement_monetization"
down_revision: str | None = "0003_admin_cms_rbac_audit"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

JSONType = sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql")


def upgrade() -> None:
    op.create_table(
        "ad_placements",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("placement_key", sa.String(length=100), nullable=False),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("page_type", sa.String(length=40), nullable=False),
        sa.Column("position", sa.String(length=40), nullable=False),
        sa.Column("device_targeting", JSONType, nullable=False),
        sa.Column("ad_format", sa.String(length=40), nullable=False, server_default="RESPONSIVE"),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("priority", sa.Integer(), nullable=False, server_default="100"),
        sa.Column("start_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("end_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("frequency_cap", sa.Integer(), nullable=True),
        sa.Column("is_responsive", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("fallback_behavior", sa.String(length=32), nullable=False, server_default="HIDE"),
        sa.Column("adsense_slot_id", sa.String(length=64), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_ad_placements")),
        sa.UniqueConstraint("placement_key", name=op.f("uq_ad_placements_placement_key")),
    )
    op.create_index(
        op.f("ix_ad_placements_placement_key"), "ad_placements", ["placement_key"], unique=True
    )
    op.create_index(
        op.f("ix_ad_placements_page_type"), "ad_placements", ["page_type"], unique=False
    )
    op.create_index(op.f("ix_ad_placements_position"), "ad_placements", ["position"], unique=False)
    op.create_index(
        op.f("ix_ad_placements_is_enabled"), "ad_placements", ["is_enabled"], unique=False
    )
    op.create_index(
        "ix_ad_placements_page_pos_enabled",
        "ad_placements",
        ["page_type", "position", "is_enabled"],
        unique=False,
    )

    op.create_table(
        "ad_campaigns",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("advertiser_name", sa.String(length=200), nullable=False),
        sa.Column("campaign_type", sa.String(length=40), nullable=False),
        sa.Column("placement_id", sa.Uuid(), nullable=True),
        sa.Column("destination_url", sa.String(length=500), nullable=True),
        sa.Column("start_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("end_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("priority", sa.Integer(), nullable=False, server_default="100"),
        sa.Column("weight", sa.Integer(), nullable=False, server_default="100"),
        sa.Column("target_devices", JSONType, nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_sponsored", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("sponsored_label_hi", sa.String(length=100), nullable=True),
        sa.Column("sponsored_label_en", sa.String(length=100), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(
            ["placement_id"],
            ["ad_placements.id"],
            name=op.f("fk_ad_campaigns_placement_id_ad_placements"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_ad_campaigns")),
    )
    op.create_index(
        op.f("ix_ad_campaigns_campaign_type"), "ad_campaigns", ["campaign_type"], unique=False
    )
    op.create_index(
        op.f("ix_ad_campaigns_placement_id"), "ad_campaigns", ["placement_id"], unique=False
    )
    op.create_index(op.f("ix_ad_campaigns_start_at"), "ad_campaigns", ["start_at"], unique=False)
    op.create_index(op.f("ix_ad_campaigns_end_at"), "ad_campaigns", ["end_at"], unique=False)
    op.create_index(op.f("ix_ad_campaigns_priority"), "ad_campaigns", ["priority"], unique=False)
    op.create_index(op.f("ix_ad_campaigns_is_active"), "ad_campaigns", ["is_active"], unique=False)
    op.create_index(
        "ix_ad_campaigns_active_priority",
        "ad_campaigns",
        ["is_active", "priority"],
        unique=False,
    )

    op.create_table(
        "ad_creatives",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("campaign_id", sa.Uuid(), nullable=False),
        sa.Column("creative_type", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=True),
        sa.Column("media_id", sa.Uuid(), nullable=True),
        sa.Column("image_url", sa.String(length=500), nullable=True),
        sa.Column("alt_text", sa.String(length=255), nullable=True),
        sa.Column("html_content", sa.Text(), nullable=True),
        sa.Column("adsense_slot_id", sa.String(length=64), nullable=True),
        sa.Column("width", sa.Integer(), nullable=True),
        sa.Column("height", sa.Integer(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.ForeignKeyConstraint(
            ["campaign_id"],
            ["ad_campaigns.id"],
            name=op.f("fk_ad_creatives_campaign_id_ad_campaigns"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["media_id"],
            ["media_metadata.id"],
            name=op.f("fk_ad_creatives_media_id_media_metadata"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_ad_creatives")),
    )
    op.create_index(
        op.f("ix_ad_creatives_campaign_id"), "ad_creatives", ["campaign_id"], unique=False
    )

    op.create_table(
        "ad_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("event_type", sa.String(length=24), nullable=False),
        sa.Column("placement_id", sa.Uuid(), nullable=True),
        sa.Column("campaign_id", sa.Uuid(), nullable=True),
        sa.Column("device_category", sa.String(length=24), nullable=False),
        sa.Column("page_type", sa.String(length=40), nullable=True),
        sa.Column("dedupe_hash", sa.String(length=64), nullable=True),
        sa.Column("consent_granted", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["placement_id"],
            ["ad_placements.id"],
            name=op.f("fk_ad_events_placement_id_ad_placements"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["campaign_id"],
            ["ad_campaigns.id"],
            name=op.f("fk_ad_events_campaign_id_ad_campaigns"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_ad_events")),
    )
    op.create_index(op.f("ix_ad_events_event_type"), "ad_events", ["event_type"], unique=False)
    op.create_index(op.f("ix_ad_events_placement_id"), "ad_events", ["placement_id"], unique=False)
    op.create_index(op.f("ix_ad_events_campaign_id"), "ad_events", ["campaign_id"], unique=False)
    op.create_index(
        op.f("ix_ad_events_device_category"), "ad_events", ["device_category"], unique=False
    )
    op.create_index(op.f("ix_ad_events_dedupe_hash"), "ad_events", ["dedupe_hash"], unique=False)
    op.create_index(op.f("ix_ad_events_created_at"), "ad_events", ["created_at"], unique=False)
    op.create_index(
        "ix_ad_events_campaign_type_created",
        "ad_events",
        ["campaign_id", "event_type", "created_at"],
        unique=False,
    )
    op.create_index(
        "ix_ad_events_placement_type_created",
        "ad_events",
        ["placement_id", "event_type", "created_at"],
        unique=False,
    )

    op.create_table(
        "ad_provider_settings",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("provider_code", sa.String(length=40), nullable=False),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("publisher_id", sa.String(length=120), nullable=True),
        sa.Column(
            "script_loading_mode",
            sa.String(length=32),
            nullable=False,
            server_default="CONSENT_REQUIRED",
        ),
        sa.Column("config_json", JSONType, nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_ad_provider_settings")),
        sa.UniqueConstraint("provider_code", name=op.f("uq_ad_provider_settings_provider_code")),
    )
    op.create_index(
        op.f("ix_ad_provider_settings_provider_code"),
        "ad_provider_settings",
        ["provider_code"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_ad_provider_settings_provider_code"), table_name="ad_provider_settings")
    op.drop_table("ad_provider_settings")

    op.drop_index("ix_ad_events_placement_type_created", table_name="ad_events")
    op.drop_index("ix_ad_events_campaign_type_created", table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_created_at"), table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_dedupe_hash"), table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_device_category"), table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_campaign_id"), table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_placement_id"), table_name="ad_events")
    op.drop_index(op.f("ix_ad_events_event_type"), table_name="ad_events")
    op.drop_table("ad_events")

    op.drop_index(op.f("ix_ad_creatives_campaign_id"), table_name="ad_creatives")
    op.drop_table("ad_creatives")

    op.drop_index("ix_ad_campaigns_active_priority", table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_is_active"), table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_priority"), table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_end_at"), table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_start_at"), table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_placement_id"), table_name="ad_campaigns")
    op.drop_index(op.f("ix_ad_campaigns_campaign_type"), table_name="ad_campaigns")
    op.drop_table("ad_campaigns")

    op.drop_index("ix_ad_placements_page_pos_enabled", table_name="ad_placements")
    op.drop_index(op.f("ix_ad_placements_is_enabled"), table_name="ad_placements")
    op.drop_index(op.f("ix_ad_placements_position"), table_name="ad_placements")
    op.drop_index(op.f("ix_ad_placements_page_type"), table_name="ad_placements")
    op.drop_index(op.f("ix_ad_placements_placement_key"), table_name="ad_placements")
    op.drop_table("ad_placements")
