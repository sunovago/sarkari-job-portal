import uuid
from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.job import JSONType


class ContentType(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Configurable content type registry for the Universal Dynamic Details Engine."""

    __tablename__ = "content_types"

    code: Mapped[str] = mapped_column(String(48), unique=True, index=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    name_hi: Mapped[str] = mapped_column(String(120), nullable=False)
    name_en: Mapped[str] = mapped_column(String(120), nullable=False)
    description_hi: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    route_prefix: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    templates: Mapped[list["ContentTemplate"]] = relationship(back_populates="content_type")
    entries: Mapped[list["ContentEntry"]] = relationship(back_populates="content_type")


class ContentTemplate(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Reusable starting section structure for a content type."""

    __tablename__ = "content_templates"

    code: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    content_type_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_types.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name_hi: Mapped[str] = mapped_column(String(160), nullable=False)
    name_en: Mapped[str] = mapped_column(String(160), nullable=False)
    description_hi: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    default_sections: Mapped[list[dict[str, object]]] = mapped_column(
        JSONType,
        default=list,
        nullable=False,
    )
    is_system: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    content_type: Mapped[ContentType] = relationship(back_populates="templates", lazy="joined")


class ContentSectionPreset(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Reusable section preset that admins can insert into any content entry."""

    __tablename__ = "content_section_presets"

    code: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    section_type: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    title_hi: Mapped[str] = mapped_column(String(200), nullable=False)
    title_en: Mapped[str] = mapped_column(String(200), nullable=False)
    default_payload_hi: Mapped[dict[str, object]] = mapped_column(
        JSONType,
        default=dict,
        nullable=False,
    )
    default_payload_en: Mapped[dict[str, object]] = mapped_column(
        JSONType,
        default=dict,
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)


class ContentEntry(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Core dynamic content entity powering all portal detail pages."""

    __tablename__ = "content_entries"
    __table_args__ = (
        Index("ix_content_entries_type_pub_status", "content_type_id", "publication_status"),
        Index("ix_content_entries_pub_status_published_at", "publication_status", "published_at"),
    )

    content_type_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_types.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    template_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_templates.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    publication_status: Mapped[str] = mapped_column(
        String(24),
        default="DRAFT",
        nullable=False,
        index=True,
    )
    published_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )
    scheduled_publish_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Taxonomy & classification
    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    department_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("departments.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    recruitment_board_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("recruitment_boards.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category_code: Mapped[str] = mapped_column(String(32), default="OTHER", nullable=False)

    # Recruitment / Examination common structured metadata
    application_status: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    advertisement_number: Mapped[str | None] = mapped_column(String(120), nullable=True)
    post_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    total_vacancies: Mapped[int | None] = mapped_column(Integer, nullable=True)
    qualification_category: Mapped[str | None] = mapped_column(String(120), nullable=True)
    employment_type: Mapped[str | None] = mapped_column(String(40), nullable=True)
    job_location: Mapped[str | None] = mapped_column(String(160), nullable=True)

    # Key official dates
    notification_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    application_start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    application_end_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    exam_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    result_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    # Official source verification
    official_source_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    notification_number: Mapped[str | None] = mapped_column(String(120), nullable=True)
    last_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    verified_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    verification_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    correction_history: Mapped[list[dict[str, object]]] = mapped_column(
        JSONType,
        default=list,
        nullable=False,
    )

    # Type-specific validated payload (recruitment, result, admit_card, answer_key, admission, etc.)
    structured_data: Mapped[dict[str, object]] = mapped_column(
        JSONType,
        default=dict,
        nullable=False,
    )

    # Workflow & authorship
    created_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    updated_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    reviewed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    approved_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    review_note: Mapped[str | None] = mapped_column(Text, nullable=True)

    content_type: Mapped[ContentType] = relationship(back_populates="entries", lazy="joined")
    organization = relationship("Organization", lazy="joined")
    department = relationship("Department", lazy="joined")
    recruitment_board = relationship("RecruitmentBoard", lazy="joined")
    translations: Mapped[list["ContentTranslation"]] = relationship(
        back_populates="entry",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    sections: Mapped[list["ContentSection"]] = relationship(
        back_populates="entry",
        cascade="all, delete-orphan",
        order_by="ContentSection.sort_order",
        lazy="selectin",
    )
    revisions: Mapped[list["ContentRevision"]] = relationship(
        back_populates="entry",
        cascade="all, delete-orphan",
        order_by="ContentRevision.revision_number.desc()",
    )


class ContentTranslation(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Bilingual (hi/en) metadata and SEO fields for a content entry."""

    __tablename__ = "content_translations"
    __table_args__ = (
        UniqueConstraint(
            "content_entry_id",
            "language",
            name="uq_content_translations_entry_lang",
        ),
    )

    content_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    short_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    localized_slug: Mapped[str | None] = mapped_column(String(160), nullable=True)
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    completeness_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    entry: Mapped[ContentEntry] = relationship(back_populates="translations")


class ContentSection(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Ordered, toggleable, bilingual dynamic section belonging to a content entry."""

    __tablename__ = "content_sections"
    __table_args__ = (Index("ix_content_sections_entry_sort", "content_entry_id", "sort_order"),)

    content_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    section_key: Mapped[str] = mapped_column(String(80), nullable=False)
    section_type: Mapped[str] = mapped_column(String(48), nullable=False)
    title_hi: Mapped[str] = mapped_column(String(200), nullable=False)
    title_en: Mapped[str] = mapped_column(String(200), nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    payload_hi: Mapped[dict[str, object]] = mapped_column(JSONType, default=dict, nullable=False)
    payload_en: Mapped[dict[str, object]] = mapped_column(JSONType, default=dict, nullable=False)

    entry: Mapped[ContentEntry] = relationship(back_populates="sections")


class ContentRelation(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Directed relationship between two content entries."""

    __tablename__ = "content_relations"
    __table_args__ = (
        UniqueConstraint(
            "source_entry_id",
            "target_entry_id",
            "relation_type",
            name="uq_content_relations_src_tgt_type",
        ),
    )

    source_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    target_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    relation_type: Mapped[str] = mapped_column(String(48), nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class ContentRevision(UUIDPrimaryKeyMixin, Base):
    """Immutable snapshot of a content entry for audit, comparison, and rollback."""

    __tablename__ = "content_revisions"
    __table_args__ = (
        UniqueConstraint(
            "content_entry_id",
            "revision_number",
            name="uq_content_revisions_entry_num",
        ),
    )

    content_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    revision_number: Mapped[int] = mapped_column(Integer, nullable=False)
    version_at_revision: Mapped[int] = mapped_column(Integer, nullable=False)
    publication_status: Mapped[str] = mapped_column(String(24), nullable=False)
    change_summary: Mapped[str | None] = mapped_column(String(500), nullable=True)
    snapshot: Mapped[dict[str, object]] = mapped_column(JSONType, nullable=False)
    created_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
    )

    entry: Mapped[ContentEntry] = relationship(back_populates="revisions")


class ContentSlugHistory(UUIDPrimaryKeyMixin, Base):
    """Historical slug mapping for safe 301/308 redirects without redirect loops."""

    __tablename__ = "content_slug_history"

    content_entry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("content_entries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    old_slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    new_slug: Mapped[str] = mapped_column(String(160), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
