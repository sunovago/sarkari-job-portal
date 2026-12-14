from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import (
    CommonDocument,
    LanguageCode,
    RelatedExaminationRef,
    SafeHttpUrl,
    SortOrder,
)
from app.schemas.job import JobCategory

AnswerKeyType = Literal[
    "PROVISIONAL",
    "FINAL",
    "MASTER_QUESTION_PAPER",
    "QUESTION_PAPER_WITH_KEY",
    "RESPONSE_SHEET",
    "REVISED",
]

AnswerKeyStatus = Literal[
    "UPCOMING",
    "PROVISIONAL_RELEASED",
    "OBJECTION_WINDOW_OPEN",
    "FINAL_RELEASED",
    "ARCHIVED",
]
AnswerKeySortBy = Literal["published_at", "title", "examination_year"]


class AnswerKeyListParams(BaseModel):
    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    organization: str | None = Field(default=None, max_length=120)
    category: JobCategory | None = None
    year: int | None = Field(default=None, ge=1990, le=2100)
    type: AnswerKeyType | None = None
    status: AnswerKeyStatus | None = None
    published_date: str | None = Field(default=None, max_length=32)
    sort_by: AnswerKeySortBy = "published_at"
    sort_order: SortOrder = "desc"
    language: LanguageCode | None = None


class AnswerKeyItem(BaseModel):
    id: str
    slug: str
    title: str
    organization: str | None = None
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    category: JobCategory
    answer_key_type: AnswerKeyType
    answer_key_status: AnswerKeyStatus
    published_at: str | None = None
    objection_end_date: str | None = None
    download_url: SafeHttpUrl = None
    language: LanguageCode


class AnswerKeyDetail(AnswerKeyItem):
    examination_date: str | None = None
    provisional_release_date: str | None = None
    objection_start_date: str | None = None
    final_release_date: str | None = None
    available_paper_sets: list[str] = Field(default_factory=list)
    answer_key_documents: list[CommonDocument] = Field(default_factory=list)
    question_paper_documents: list[CommonDocument] = Field(default_factory=list)
    response_sheet_url: SafeHttpUrl = None
    objection_url: SafeHttpUrl = None
    objection_fee: str | None = None
    objection_instructions: list[str] = Field(default_factory=list)
    objection_required_documents: list[str] = Field(default_factory=list)
    official_website_url: SafeHttpUrl = None
    instructions: list[str] = Field(default_factory=list)
    short_description: str | None = None
    related_result: RelatedExaminationRef | None = None
    related_admit_card: RelatedExaminationRef | None = None
    related_job: RelatedExaminationRef | None = None
    seo_title: str | None = None
    seo_description: str | None = None
