from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.admit_card import AdmitCardItem
from app.schemas.answer_key import AnswerKeyItem
from app.schemas.common import LocalizedText, SafeHttpUrl
from app.schemas.job import JobListingItem
from app.schemas.result import ResultItem

CategoryType = Literal[
    "QUALIFICATION",
    "STATE",
    "DEPARTMENT",
    "EXAMINATION",
    "EMPLOYMENT_TYPE",
    "ORGANIZATION",
    "EXAM_BOARD",
]


class CategoryItem(BaseModel):
    id: str
    slug: str
    name: str
    localized_name: LocalizedText
    description: str
    localized_description: LocalizedText
    type: CategoryType
    parent_id: str | None = None
    icon: str | None = None
    display_order: int = 0
    is_featured: bool = False
    is_active: bool = True


class CategoryContentResponse(BaseModel):
    category_slug: str
    jobs: list[JobListingItem] = Field(default_factory=list)
    results: list[ResultItem] = Field(default_factory=list)
    admit_cards: list[AdmitCardItem] = Field(default_factory=list)
    answer_keys: list[AnswerKeyItem] = Field(default_factory=list)


class OrganizationItem(BaseModel):
    id: str
    slug: str
    name: str
    localized_name: LocalizedText
    short_name: str | None = None
    description: str | None = None
    localized_description: LocalizedText | None = None
    official_website: SafeHttpUrl = None
    is_active: bool = True


class DepartmentItem(BaseModel):
    id: str
    slug: str
    name: str
    localized_name: LocalizedText
    description: str | None = None
    localized_description: LocalizedText | None = None
    is_active: bool = True


class FilterOption(BaseModel):
    value: str
    label: LocalizedText


class FilterGroup(BaseModel):
    key: str
    label: LocalizedText
    options: list[FilterOption] = Field(default_factory=list)


class FilterMetadataResponse(BaseModel):
    content_type: str
    groups: list[FilterGroup] = Field(default_factory=list)
