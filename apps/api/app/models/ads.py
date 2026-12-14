import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.job import JSONType


class AdPlacement(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Configurable advertisement placement slot across public pages."""

    __tablename__ = "ad_placements"
    __table_args__ = (
        Index("ix_ad_placements_page_pos_enabled", "page_type", "position", "is_enabled"),
    )

    placement_key: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    page_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    position: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    device_targeting: Mapped[list[str]] = mapped_column(
        JSONType,
        default=lambda: ["DESKTOP", "TABLET", "MOBILE"],
        nullable=False,
    )
    ad_format: Mapped[str] = mapped_column(String(40), default="RESPONSIVE", nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    priority: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    start_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    end_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    frequency_cap: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_responsive: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    fallback_behavior: Mapped[str] = mapped_column(String(32), default="HIDE", nullable=False)
    adsense_slot_id: Mapped[str | None] = mapped_column(String(64), nullable=True)

    campaigns: Mapped[list["AdCampaign"]] = relationship(back_populates="placement")


class AdCampaign(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Scheduled advertisement campaign targeting a placement."""

    __tablename__ = "ad_campaigns"
    __table_args__ = (Index("ix_ad_campaigns_active_priority", "is_active", "priority"),)

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    advertiser_name: Mapped[str] = mapped_column(String(200), nullable=False)
    campaign_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    placement_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("ad_placements.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    destination_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    start_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )
    end_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )
    priority: Mapped[int] = mapped_column(Integer, default=100, nullable=False, index=True)
    weight: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    target_devices: Mapped[list[str]] = mapped_column(
        JSONType,
        default=lambda: ["DESKTOP", "TABLET", "MOBILE"],
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_sponsored: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    sponsored_label_hi: Mapped[str | None] = mapped_column(String(100), nullable=True)
    sponsored_label_en: Mapped[str | None] = mapped_column(String(100), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    placement: Mapped[AdPlacement | None] = relationship(back_populates="campaigns")
    creatives: Mapped[list["AdCreative"]] = relationship(
        back_populates="campaign",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class AdCreative(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Creative asset or provider slot linked to a campaign."""

    __tablename__ = "ad_creatives"

    campaign_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("ad_campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    creative_type: Mapped[str] = mapped_column(String(32), nullable=False)
    title: Mapped[str | None] = mapped_column(String(200), nullable=True)
    media_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("media_metadata.id", ondelete="SET NULL"),
        nullable=True,
    )
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    alt_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    html_content: Mapped[str | None] = mapped_column(Text, nullable=True)
    adsense_slot_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    width: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    campaign: Mapped[AdCampaign] = relationship(back_populates="creatives")


class AdEvent(UUIDPrimaryKeyMixin, Base):
    """Privacy-conscious ad telemetry event (request, impression, click)."""

    __tablename__ = "ad_events"
    __table_args__ = (
        Index("ix_ad_events_campaign_type_created", "campaign_id", "event_type", "created_at"),
        Index("ix_ad_events_placement_type_created", "placement_id", "event_type", "created_at"),
    )

    event_type: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    placement_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("ad_placements.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    campaign_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("ad_campaigns.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    device_category: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    page_type: Mapped[str | None] = mapped_column(String(40), nullable=True)
    dedupe_hash: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    consent_granted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
    )


class AdProviderSetting(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Non-secret provider and consent configuration for ad networks."""

    __tablename__ = "ad_provider_settings"

    provider_code: Mapped[str] = mapped_column(String(40), unique=True, index=True, nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    publisher_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    script_loading_mode: Mapped[str] = mapped_column(
        String(32),
        default="CONSENT_REQUIRED",
        nullable=False,
    )
    config_json: Mapped[dict | None] = mapped_column(JSONType, nullable=True)
