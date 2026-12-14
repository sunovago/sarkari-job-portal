import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    JSON,
    Boolean,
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
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

JSONType = JSON().with_variant(JSONB(), "postgresql")


class Job(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Core recruitment notification entity."""

    __tablename__ = "jobs"
    __table_args__ = (
        Index("ix_jobs_pub_status_published_at", "publication_status", "published_at"),
    )

    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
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
    job_status: Mapped[str] = mapped_column(
        String(32),
        default="UPCOMING",
        nullable=False,
        index=True,
    )
    total_vacancies: Mapped[int | None] = mapped_column(Integer, nullable=True)
    employment_type: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    qualification: Mapped[str | None] = mapped_column(String(160), nullable=True)
    state: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    application_start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    application_end_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    notification_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    examination_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    minimum_age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    maximum_age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    official_notification_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    official_website_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    apply_online_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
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
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    organization = relationship("Organization", lazy="joined")
    department = relationship("Department", lazy="joined")
    recruitment_board = relationship("RecruitmentBoard", lazy="joined")
    translations: Mapped[list["JobTranslation"]] = relationship(
        back_populates="job",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    fees: Mapped[list["JobFee"]] = relationship(
        back_populates="job",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    vacancies: Mapped[list["JobVacancy"]] = relationship(
        back_populates="job",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    documents: Mapped[list["JobDocument"]] = relationship(
        back_populates="job",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class JobTranslation(UUIDPrimaryKeyMixin, Base):
    """Localized content for a job notification."""

    __tablename__ = "job_translations"
    __table_args__ = (UniqueConstraint("job_id", "language", name="uq_job_translations_job_lang"),)

    job_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    short_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    detailed_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    eligibility: Mapped[dict[str, object] | None] = mapped_column(JSONType, nullable=True)
    selection_process: Mapped[list[dict[str, object]] | None] = mapped_column(
        JSONType,
        nullable=True,
    )
    exam_pattern: Mapped[list[dict[str, object]] | None] = mapped_column(JSONType, nullable=True)
    syllabus: Mapped[list[dict[str, object]] | None] = mapped_column(JSONType, nullable=True)
    important_instructions: Mapped[list[str] | None] = mapped_column(JSONType, nullable=True)
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    job: Mapped[Job] = relationship(back_populates="translations")


class JobFee(UUIDPrimaryKeyMixin, Base):
    """Category-wise application fee for a job."""

    __tablename__ = "job_fees"

    job_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR", nullable=False)
    is_waived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    payment_notes: Mapped[str | None] = mapped_column(String(255), nullable=True)

    job: Mapped[Job] = relationship(back_populates="fees")


class JobVacancy(UUIDPrimaryKeyMixin, Base):
    """Post/category/state-wise vacancy breakdown for a job."""

    __tablename__ = "job_vacancies"

    job_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    post_name: Mapped[str] = mapped_column(String(200), nullable=False)
    category_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    state: Mapped[str | None] = mapped_column(String(120), nullable=True)
    vacancy_count: Mapped[int] = mapped_column(Integer, nullable=False)

    job: Mapped[Job] = relationship(back_populates="vacancies")


class JobDocument(UUIDPrimaryKeyMixin, Base):
    """Official documents attached to a job notification."""

    __tablename__ = "job_documents"

    job_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    document_type: Mapped[str] = mapped_column(String(40), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    language: Mapped[str | None] = mapped_column(String(16), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    job: Mapped[Job] = relationship(back_populates="documents")
