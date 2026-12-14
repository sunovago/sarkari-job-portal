from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.admit_card import AdmitCardItem
from app.schemas.answer_key import AnswerKeyItem
from app.schemas.common import LanguageCode, SortOrder
from app.schemas.job import EmploymentType, JobCategory, JobListingItem
from app.schemas.result import ResultItem

SearchContentType = Literal["all", "jobs", "results", "admit_cards", "answer_keys"]
GlobalSearchSortBy = Literal["relevance", "published_newest", "published_oldest", "title"]


class GlobalSearchParams(BaseModel):
    q: str | None = Field(default=None, max_length=120)
    type: SearchContentType = "all"
    qualification: str | None = Field(default=None, max_length=80)
    state: str | None = Field(default=None, max_length=80)
    department: str | None = Field(default=None, max_length=120)
    organization: str | None = Field(default=None, max_length=120)
    examination_category: JobCategory | None = None
    employment_type: EmploymentType | None = None
    year: int | None = Field(default=None, ge=1990, le=2100)
    status: str | None = Field(default=None, max_length=40)
    sort_by: GlobalSearchSortBy = "relevance"
    sort_order: SortOrder = "desc"
    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    language: LanguageCode | None = None


class GlobalSearchResponse(BaseModel):
    query: str
    jobs: list[JobListingItem] = Field(default_factory=list)
    results: list[ResultItem] = Field(default_factory=list)
    admit_cards: list[AdmitCardItem] = Field(default_factory=list)
    answer_keys: list[AnswerKeyItem] = Field(default_factory=list)
