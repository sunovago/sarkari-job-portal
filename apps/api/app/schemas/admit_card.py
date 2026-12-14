from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import LanguageCode, RelatedExaminationRef, SafeHttpUrl, SortOrder
from app.schemas.job import JobCategory

AdmitCardStatus = Literal[
    "UPCOMING",
    "RELEASED",
    "DOWNLOAD_AVAILABLE",
    "EXAM_COMPLETED",
    "ARCHIVED",
]
AdmitCardSortBy = Literal["release_date", "examination_date", "title"]


class AdmitCardListParams(BaseModel):
    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    organization: str | None = Field(default=None, max_length=120)
    category: JobCategory | None = None
    year: int | None = Field(default=None, ge=1990, le=2100)
    status: AdmitCardStatus | None = None
    release_date: str | None = Field(default=None, max_length=32)
    examination_date: str | None = Field(default=None, max_length=32)
    sort_by: AdmitCardSortBy = "release_date"
    sort_order: SortOrder = "desc"
    language: LanguageCode | None = None


class AdmitCardItem(BaseModel):
    id: str
    slug: str
    title: str
    organization: str | None = None
    recruitment_board: str | None = None
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    category: JobCategory
    release_date: str | None = None
    examination_date: str | None = None
    admit_card_status: AdmitCardStatus
    download_url: SafeHttpUrl = None
    language: LanguageCode


class AdmitCardDetail(AdmitCardItem):
    application_date: str | None = None
    reporting_time: str | None = None
    shift_details: str | None = None
    exam_city_url: SafeHttpUrl = None
    official_notification_url: SafeHttpUrl = None
    official_website_url: SafeHttpUrl = None
    required_login_fields: list[str] = Field(default_factory=list)
    printed_details_checklist: list[str] = Field(default_factory=list)
    instructions: list[str] = Field(default_factory=list)
    short_description: str | None = None
    related_result: RelatedExaminationRef | None = None
    related_answer_key: RelatedExaminationRef | None = None
    related_job: RelatedExaminationRef | None = None
    seo_title: str | None = None
    seo_description: str | None = None
