import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.job import JSONType


class Result(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Examination result entity."""

    __tablename__ = "results"
    __table_args__ = (
        Index("ix_results_pub_status_published_at", "publication_status", "published_at"),
    )

    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    job_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category_code: Mapped[str] = mapped_column(String(32), default="OTHER", nullable=False)
    examination_name: Mapped[str] = mapped_column(String(255), nullable=False)
    examination_year: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    examination_stage: Mapped[str | None] = mapped_column(String(120), nullable=True)
    result_type: Mapped[str] = mapped_column(String(40), nullable=False)
    result_status: Mapped[str] = mapped_column(String(32), default="UPCOMING", nullable=False)
    examination_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    result_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    official_website_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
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

    organization = relationship("Organization", lazy="joined")
    translations: Mapped[list["ResultTranslation"]] = relationship(
        back_populates="result",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    documents: Mapped[list["ResultDocument"]] = relationship(
        back_populates="result",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    cutoffs: Mapped[list["ResultCutoff"]] = relationship(
        back_populates="result",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class ResultTranslation(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "result_translations"
    __table_args__ = (
        UniqueConstraint("result_id", "language", name="uq_result_translations_res_lang"),
    )

    result_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("results.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    instructions: Mapped[list[str] | None] = mapped_column(JSONType, nullable=True)
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    result: Mapped[Result] = relationship(back_populates="translations")


class ResultDocument(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "result_documents"

    result_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("results.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    document_type: Mapped[str] = mapped_column(String(40), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    language: Mapped[str | None] = mapped_column(String(16), nullable=True)

    result: Mapped[Result] = relationship(back_populates="documents")


class ResultCutoff(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "result_cutoffs"

    result_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("results.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    cutoff_value: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    maximum_marks: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    notes: Mapped[str | None] = mapped_column(String(255), nullable=True)

    result: Mapped[Result] = relationship(back_populates="cutoffs")


class AdmitCard(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Examination admit card entity."""

    __tablename__ = "admit_cards"
    __table_args__ = (
        Index("ix_admit_cards_pub_status_published_at", "publication_status", "published_at"),
    )

    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    job_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category_code: Mapped[str] = mapped_column(String(32), default="OTHER", nullable=False)
    examination_name: Mapped[str] = mapped_column(String(255), nullable=False)
    examination_year: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    examination_stage: Mapped[str | None] = mapped_column(String(120), nullable=True)
    release_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    examination_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    admit_card_status: Mapped[str] = mapped_column(String(32), default="UPCOMING", nullable=False)
    download_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    official_website_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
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

    organization = relationship("Organization", lazy="joined")
    translations: Mapped[list["AdmitCardTranslation"]] = relationship(
        back_populates="admit_card",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class AdmitCardTranslation(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "admit_card_translations"
    __table_args__ = (
        UniqueConstraint("admit_card_id", "language", name="uq_admit_card_translations_ac_lang"),
    )

    admit_card_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("admit_cards.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    instructions: Mapped[list[str] | None] = mapped_column(JSONType, nullable=True)
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    admit_card: Mapped[AdmitCard] = relationship(back_populates="translations")


class AnswerKey(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Examination answer key entity."""

    __tablename__ = "answer_keys"
    __table_args__ = (
        Index("ix_answer_keys_pub_status_published_at", "publication_status", "published_at"),
    )

    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    job_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category_code: Mapped[str] = mapped_column(String(32), default="OTHER", nullable=False)
    examination_name: Mapped[str] = mapped_column(String(255), nullable=False)
    examination_year: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    examination_stage: Mapped[str | None] = mapped_column(String(120), nullable=True)
    answer_key_type: Mapped[str] = mapped_column(String(40), nullable=False)
    answer_key_status: Mapped[str] = mapped_column(String(32), default="UPCOMING", nullable=False)
    examination_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    provisional_release_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    objection_start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    objection_end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    final_release_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    download_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    objection_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    official_website_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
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

    organization = relationship("Organization", lazy="joined")
    translations: Mapped[list["AnswerKeyTranslation"]] = relationship(
        back_populates="answer_key",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    documents: Mapped[list["AnswerKeyDocument"]] = relationship(
        back_populates="answer_key",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class AnswerKeyTranslation(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "answer_key_translations"
    __table_args__ = (
        UniqueConstraint("answer_key_id", "language", name="uq_answer_key_translations_ak_lang"),
    )

    answer_key_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("answer_keys.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    instructions: Mapped[list[str] | None] = mapped_column(JSONType, nullable=True)
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    answer_key: Mapped[AnswerKey] = relationship(back_populates="translations")


class AnswerKeyDocument(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "answer_key_documents"

    answer_key_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("answer_keys.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    document_type: Mapped[str] = mapped_column(String(40), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    language: Mapped[str | None] = mapped_column(String(16), nullable=True)

    answer_key: Mapped[AnswerKey] = relationship(back_populates="documents")


class RelatedContent(UUIDPrimaryKeyMixin, Base):
    """Explicit cross-module relationship between published entities."""

    __tablename__ = "related_content"
    __table_args__ = (
        UniqueConstraint(
            "source_type",
            "source_id",
            "target_type",
            "target_id",
            name="uq_related_content_edge",
        ),
        Index("ix_related_content_source", "source_type", "source_id"),
    )

    source_type: Mapped[str] = mapped_column(String(24), nullable=False)
    source_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    target_type: Mapped[str] = mapped_column(String(24), nullable=False)
    target_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    relationship_type: Mapped[str] = mapped_column(String(40), default="RELATED", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
