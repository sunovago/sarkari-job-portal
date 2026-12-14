import re
from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from app.schemas.common import (
    SLUG_PATTERN,
    LanguageCode,
    SafeHttpUrl,
    SortOrder,
    validate_safe_http_url,
)

ContentTypeCode = Literal[
    "recruitment",
    "result",
    "admit_card",
    "answer_key",
    "syllabus",
    "admission",
    "scholarship",
    "exam_notification",
    "general_information",
]

SectionTypeCode = Literal[
    "rich_text",
    "simple_text",
    "table",
    "ordered_list",
    "unordered_list",
    "timeline",
    "date_table",
    "fee_table",
    "vacancy_table",
    "qualification_table",
    "important_links",
    "faq",
    "downloadable_file",
    "alert_notice",
    "custom_structured",
]

ApplicationStatusCode = Literal[
    "UPCOMING",
    "APPLICATION_STARTED",
    "APPLICATION_OPEN",
    "LAST_DATE_APPROACHING",
    "APPLICATION_CLOSED",
    "CORRECTION_WINDOW_OPEN",
    "EXAMINATION_SCHEDULED",
    "RESULT_DECLARED",
    "ARCHIVED",
]

ContentRelationType = Literal[
    "related_recruitment",
    "related_result",
    "related_admit_card",
    "related_answer_key",
    "related_syllabus",
    "related_content",
]

RESERVED_SLUGS: frozenset[str] = frozenset(
    {
        "jobs",
        "latest-jobs",
        "results",
        "result",
        "admit-cards",
        "admit-card",
        "answer-keys",
        "answer-key",
        "syllabus",
        "admission",
        "admissions",
        "scholarship",
        "scholarships",
        "exam-notification",
        "qualification",
        "state-jobs",
        "departments",
        "exams",
        "search",
        "content",
        "admin",
        "api",
        "hi",
        "en",
        "robots.txt",
        "sitemap.xml",
    }
)

_SCRIPT_TAG_RE = re.compile(
    r"<\s*(script|iframe|object|embed|style)[^>]*>.*?<\s*/\s*\1\s*>", re.I | re.S
)
_STANDALONE_DANGEROUS_TAG_RE = re.compile(
    r"<\s*/?\s*(script|iframe|object|embed|style)[^>]*>", re.I
)
_EVENT_HANDLER_RE = re.compile(r"\son[a-z]+\s*=\s*(['\"]).*?\1", re.I | re.S)
_EVENT_HANDLER_UNQUOTED_RE = re.compile(r"\son[a-z]+\s*=\s*[^\s>]+", re.I)
_DANGEROUS_URI_RE = re.compile(r"(javascript|vbscript|data)\s*:", re.I)


def sanitize_rich_text(value: str) -> str:
    """Strip unsafe HTML tags, event handlers, and javascript:/data: URIs."""
    cleaned = _SCRIPT_TAG_RE.sub("", value)
    cleaned = _STANDALONE_DANGEROUS_TAG_RE.sub("", cleaned)
    cleaned = _EVENT_HANDLER_RE.sub("", cleaned)
    cleaned = _EVENT_HANDLER_UNQUOTED_RE.sub("", cleaned)
    cleaned = _DANGEROUS_URI_RE.sub("blocked:", cleaned)
    return cleaned.strip()


def sanitize_section_payload(section_type: str, payload: dict[str, Any]) -> dict[str, Any]:
    """Validate and sanitize a dynamic section payload recursively."""
    if not isinstance(payload, dict):
        raise ValueError("Section payload must be a JSON object.")

    def _sanitize_value(key: str, val: Any) -> Any:
        if isinstance(val, str):
            if key in {"url", "href", "download_url", "source_url"}:
                validated = validate_safe_http_url(val)
                return validated or ""
            return sanitize_rich_text(val)
        if isinstance(val, list):
            return [_sanitize_value(key, item) for item in val]
        if isinstance(val, dict):
            return {str(k): _sanitize_value(str(k), v) for k, v in val.items()}
        return val

    sanitized = {str(k): _sanitize_value(str(k), v) for k, v in payload.items()}

    if section_type in {"important_links", "downloadable_file"}:
        links = sanitized.get("links") or sanitized.get("items") or []
        if isinstance(links, list):
            for link in links:
                if isinstance(link, dict) and link.get("url"):
                    validate_safe_http_url(str(link["url"]))
        if sanitized.get("url"):
            validate_safe_http_url(str(sanitized["url"]))

    return sanitized


def validate_content_slug(slug: str) -> str:
    """Validate slug format and protect reserved application routes."""
    normalized = slug.strip().lower()
    if not re.match(SLUG_PATTERN, normalized) or len(normalized) > 160:
        raise ValueError("Slug must be lowercase kebab-case (1-160 chars).")
    if normalized in RESERVED_SLUGS:
        raise ValueError(f"Slug '{normalized}' is reserved and cannot be used.")
    return normalized


class ContentTypeOut(BaseModel):
    id: str
    code: str
    slug: str
    name_hi: str
    name_en: str
    description_hi: str | None = None
    description_en: str | None = None
    route_prefix: str
    is_active: bool
    display_order: int


class ContentTemplateInput(BaseModel):
    code: str = Field(..., min_length=2, max_length=64, pattern=SLUG_PATTERN)
    content_type_code: ContentTypeCode
    name_hi: str = Field(..., min_length=2, max_length=160)
    name_en: str = Field(..., min_length=2, max_length=160)
    description_hi: str | None = None
    description_en: str | None = None
    default_sections: list[dict[str, Any]] = Field(default_factory=list)
    is_active: bool = True


class ContentTemplateOut(BaseModel):
    id: str
    code: str
    content_type_code: str
    name_hi: str
    name_en: str
    description_hi: str | None = None
    description_en: str | None = None
    default_sections: list[dict[str, Any]]
    is_system: bool
    is_active: bool


class ContentSectionPresetInput(BaseModel):
    code: str = Field(..., min_length=2, max_length=64, pattern=SLUG_PATTERN)
    section_type: SectionTypeCode
    title_hi: str = Field(..., min_length=1, max_length=200)
    title_en: str = Field(..., min_length=1, max_length=200)
    default_payload_hi: dict[str, Any] = Field(default_factory=dict)
    default_payload_en: dict[str, Any] = Field(default_factory=dict)
    is_active: bool = True

    @model_validator(mode="after")
    def sanitize_payloads(self) -> "ContentSectionPresetInput":
        self.default_payload_hi = sanitize_section_payload(
            self.section_type, self.default_payload_hi
        )
        self.default_payload_en = sanitize_section_payload(
            self.section_type, self.default_payload_en
        )
        return self


class ContentSectionPresetOut(BaseModel):
    id: str
    code: str
    section_type: str
    title_hi: str
    title_en: str
    default_payload_hi: dict[str, Any]
    default_payload_en: dict[str, Any]
    is_active: bool


class ContentTranslationInput(BaseModel):
    language: LanguageCode
    title: str = Field(..., min_length=2, max_length=300)
    short_description: str | None = Field(default=None, max_length=2000)
    summary: str | None = Field(default=None, max_length=10000)
    localized_slug: str | None = Field(default=None, max_length=160)
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=500)
    is_verified: bool = False
    is_published: bool = True

    @field_validator("summary", "short_description")
    @classmethod
    def sanitize_text_fields(cls, val: str | None) -> str | None:
        return sanitize_rich_text(val) if val is not None else None

    @field_validator("localized_slug")
    @classmethod
    def check_localized_slug(cls, val: str | None) -> str | None:
        if val is None or not val.strip():
            return None
        return validate_content_slug(val)


class ContentTranslationOut(BaseModel):
    id: str
    language: LanguageCode
    title: str
    short_description: str | None = None
    summary: str | None = None
    localized_slug: str | None = None
    seo_title: str | None = None
    seo_description: str | None = None
    is_verified: bool
    is_published: bool
    completeness_score: int


class ContentSectionInput(BaseModel):
    id: str | None = None
    section_key: str = Field(..., min_length=1, max_length=80)
    section_type: SectionTypeCode
    title_hi: str = Field(..., min_length=1, max_length=200)
    title_en: str = Field(..., min_length=1, max_length=200)
    is_enabled: bool = True
    sort_order: int = Field(default=0, ge=0, le=1000)
    payload_hi: dict[str, Any] = Field(default_factory=dict)
    payload_en: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def sanitize_payloads(self) -> "ContentSectionInput":
        self.title_hi = sanitize_rich_text(self.title_hi)
        self.title_en = sanitize_rich_text(self.title_en)
        self.payload_hi = sanitize_section_payload(self.section_type, self.payload_hi)
        self.payload_en = sanitize_section_payload(self.section_type, self.payload_en)
        return self


class ContentSectionOut(BaseModel):
    id: str
    section_key: str
    section_type: str
    title_hi: str
    title_en: str
    is_enabled: bool
    sort_order: int
    payload_hi: dict[str, Any]
    payload_en: dict[str, Any]


class ContentSectionPublicOut(BaseModel):
    id: str
    section_key: str
    section_type: str
    title: str
    sort_order: int
    payload: dict[str, Any]


class ContentRelationInput(BaseModel):
    target_entry_id: str
    relation_type: ContentRelationType = "related_content"
    sort_order: int = Field(default=0, ge=0, le=500)


class ContentCreateRequest(BaseModel):
    content_type_code: ContentTypeCode
    template_code: str | None = None
    slug: str = Field(..., min_length=2, max_length=160)
    category_code: str = Field(default="OTHER", max_length=32)
    organization_id: str | None = None
    department_id: str | None = None
    recruitment_board_id: str | None = None
    category_id: str | None = None
    application_status: ApplicationStatusCode | None = None
    advertisement_number: str | None = Field(default=None, max_length=120)
    post_name: str | None = Field(default=None, max_length=200)
    total_vacancies: int | None = Field(default=None, ge=0)
    qualification_category: str | None = Field(default=None, max_length=120)
    employment_type: str | None = Field(default=None, max_length=40)
    job_location: str | None = Field(default=None, max_length=160)
    notification_date: date | None = None
    application_start_date: date | None = None
    application_end_date: date | None = None
    exam_date: date | None = None
    result_date: date | None = None
    official_source_url: SafeHttpUrl = None
    notification_number: str | None = Field(default=None, max_length=120)
    verification_notes: str | None = None
    scheduled_publish_at: datetime | None = None
    structured_data: dict[str, Any] = Field(default_factory=dict)
    translations: list[ContentTranslationInput] = Field(..., min_length=1)
    sections: list[ContentSectionInput] = Field(default_factory=list)
    relations: list[ContentRelationInput] = Field(default_factory=list)
    change_summary: str | None = Field(default=None, max_length=500)

    @field_validator("slug")
    @classmethod
    def check_slug(cls, val: str) -> str:
        return validate_content_slug(val)


class ContentUpdateRequest(BaseModel):
    expected_version: int | None = Field(default=None, ge=1)
    slug: str | None = Field(default=None, min_length=2, max_length=160)
    category_code: str | None = Field(default=None, max_length=32)
    organization_id: str | None = None
    department_id: str | None = None
    recruitment_board_id: str | None = None
    category_id: str | None = None
    application_status: ApplicationStatusCode | None = None
    advertisement_number: str | None = Field(default=None, max_length=120)
    post_name: str | None = Field(default=None, max_length=200)
    total_vacancies: int | None = Field(default=None, ge=0)
    qualification_category: str | None = Field(default=None, max_length=120)
    employment_type: str | None = Field(default=None, max_length=40)
    job_location: str | None = Field(default=None, max_length=160)
    notification_date: date | None = None
    application_start_date: date | None = None
    application_end_date: date | None = None
    exam_date: date | None = None
    result_date: date | None = None
    official_source_url: SafeHttpUrl = None
    notification_number: str | None = Field(default=None, max_length=120)
    verification_notes: str | None = None
    mark_verified: bool = False
    scheduled_publish_at: datetime | None = None
    structured_data: dict[str, Any] | None = None
    translations: list[ContentTranslationInput] | None = None
    sections: list[ContentSectionInput] | None = None
    relations: list[ContentRelationInput] | None = None
    change_summary: str | None = Field(default=None, max_length=500)

    @field_validator("slug")
    @classmethod
    def check_slug(cls, val: str | None) -> str | None:
        return validate_content_slug(val) if val is not None else None


class ContentWorkflowRequest(BaseModel):
    note: str | None = Field(default=None, max_length=500)
    scheduled_publish_at: datetime | None = None


class ContentSectionReorderRequest(BaseModel):
    section_ids: list[str] = Field(..., min_length=1)


class ContentRestoreRevisionRequest(BaseModel):
    revision_number: int = Field(..., ge=1)
    change_summary: str | None = Field(default=None, max_length=500)


class ContentRevisionOut(BaseModel):
    id: str
    revision_number: int
    version_at_revision: int
    publication_status: str
    change_summary: str | None = None
    snapshot: dict[str, Any]
    created_by_user_id: str | None = None
    created_at: datetime


class ContentRelatedPublicItem(BaseModel):
    id: str
    slug: str
    content_type_code: str
    route_prefix: str
    title: str
    relation_type: str
    published_at: datetime | None = None


class ContentEntryPublicListItem(BaseModel):
    id: str
    slug: str
    content_type_code: str
    route_prefix: str
    title: str
    short_description: str | None = None
    category_code: str
    department: str | None = None
    organization: str | None = None
    recruitment_board: str | None = None
    application_status: str | None = None
    advertisement_number: str | None = None
    post_name: str | None = None
    total_vacancies: int | None = None
    qualification_category: str | None = None
    employment_type: str | None = None
    job_location: str | None = None
    application_start_date: date | None = None
    application_end_date: date | None = None
    exam_date: date | None = None
    result_date: date | None = None
    published_at: datetime | None = None
    updated_at: datetime
    language: LanguageCode


class ContentEntryPublicDetail(ContentEntryPublicListItem):
    summary: str | None = None
    notification_date: date | None = None
    official_source_url: str | None = None
    notification_number: str | None = None
    last_verified_at: datetime | None = None
    verification_notes: str | None = None
    correction_history: list[dict[str, Any]] = Field(default_factory=list)
    structured_data: dict[str, Any] = Field(default_factory=dict)
    seo_title: str | None = None
    seo_description: str | None = None
    available_languages: list[LanguageCode] = Field(default_factory=list)
    is_fallback_language: bool = False
    sections: list[ContentSectionPublicOut] = Field(default_factory=list)
    related: list[ContentRelatedPublicItem] = Field(default_factory=list)


class ContentSlugResolveResponse(BaseModel):
    resolved: bool
    redirect_to_slug: str | None = None
    content: ContentEntryPublicDetail | None = None


class ContentEntryAdminListItem(BaseModel):
    id: str
    slug: str
    content_type_code: str
    publication_status: str
    version: int
    category_code: str
    application_status: str | None = None
    total_vacancies: int | None = None
    published_at: datetime | None = None
    scheduled_publish_at: datetime | None = None
    updated_at: datetime
    deleted_at: datetime | None = None
    title_hi: str | None = None
    title_en: str | None = None


class ContentEntryAdminDetail(ContentEntryAdminListItem):
    template_id: str | None = None
    organization_id: str | None = None
    department_id: str | None = None
    recruitment_board_id: str | None = None
    category_id: str | None = None
    advertisement_number: str | None = None
    post_name: str | None = None
    qualification_category: str | None = None
    employment_type: str | None = None
    job_location: str | None = None
    notification_date: date | None = None
    application_start_date: date | None = None
    application_end_date: date | None = None
    exam_date: date | None = None
    result_date: date | None = None
    official_source_url: str | None = None
    notification_number: str | None = None
    last_verified_at: datetime | None = None
    verification_notes: str | None = None
    correction_history: list[dict[str, Any]] = Field(default_factory=list)
    structured_data: dict[str, Any] = Field(default_factory=dict)
    review_note: str | None = None
    approved_at: datetime | None = None
    translations: list[ContentTranslationOut] = Field(default_factory=list)
    sections: list[ContentSectionOut] = Field(default_factory=list)


class ContentDashboardStats(BaseModel):
    total: int
    published: int
    draft: int
    in_review: int
    scheduled: int
    archived: int
    recently_updated: list[ContentEntryAdminListItem] = Field(default_factory=list)


class ContentPublicListParams(BaseModel):
    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    content_type: ContentTypeCode | None = None
    category_code: str | None = Field(default=None, max_length=32)
    qualification: str | None = Field(default=None, max_length=120)
    location: str | None = Field(default=None, max_length=160)
    application_status: ApplicationStatusCode | None = None
    sort_by: Literal["published_at", "updated_at", "application_end_date"] = "published_at"
    sort_order: SortOrder = "desc"
    language: LanguageCode = "hi"
