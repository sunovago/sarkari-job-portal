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

ResultType = Literal[
    "WRITTEN_RESULT",
    "PRELIMINARY_RESULT",
    "MAINS_RESULT",
    "FINAL_RESULT",
    "MERIT_LIST",
    "CUTOFF_MARKS",
    "SCORE_CARD",
    "DV_LIST",
    "SELECTION_LIST",
]

ResultStatus = Literal["UPCOMING", "DECLARED", "UPDATED", "REVISED", "ARCHIVED"]
ResultSortBy = Literal["published_at", "title", "examination_year"]


class ResultListParams(BaseModel):
    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    organization: str | None = Field(default=None, max_length=120)
    category: JobCategory | None = None
    year: int | None = Field(default=None, ge=1990, le=2100)
    type: ResultType | None = None
    status: ResultStatus | None = None
    published_date: str | None = Field(default=None, max_length=32)
    sort_by: ResultSortBy = "published_at"
    sort_order: SortOrder = "desc"
    language: LanguageCode | None = None


class ResultCutoffRow(BaseModel):
    category: str
    cutoff_marks: str
    stage: str | None = None
    notes: str | None = None


class ResultItem(BaseModel):
    id: str
    slug: str
    title: str
    organization: str | None = None
    recruitment_board: str | None = None
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    category: JobCategory
    result_type: ResultType
    result_status: ResultStatus
    examination_date: str | None = None
    published_at: str | None = None
    last_updated: str | None = None
    result_url: SafeHttpUrl = None
    language: LanguageCode


class ResultDetail(ResultItem):
    merit_list_url: SafeHttpUrl = None
    cutoff_url: SafeHttpUrl = None
    score_card_url: SafeHttpUrl = None
    official_website_url: SafeHttpUrl = None
    official_notification_url: SafeHttpUrl = None
    short_description: str | None = None
    score_card_date: str | None = None
    document_verification_date: str | None = None
    access_instructions: list[str] = Field(default_factory=list)
    important_instructions: list[str] = Field(default_factory=list)
    documents: list[CommonDocument] = Field(default_factory=list)
    category_wise_cutoff: list[ResultCutoffRow] = Field(default_factory=list)
    related_admit_card: RelatedExaminationRef | None = None
    related_answer_key: RelatedExaminationRef | None = None
    related_job: RelatedExaminationRef | None = None
    seo_title: str | None = None
    seo_description: str | None = None
