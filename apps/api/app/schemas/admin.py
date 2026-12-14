from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Any, Literal
from urllib.parse import urlparse
from uuid import UUID

from pydantic import AfterValidator, BaseModel, ConfigDict, Field


def _validate_safe_http_url(value: str | None) -> str | None:
    if value is None or value == "":
        return None
    parsed = urlparse(value.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must use http:// or https:// with a valid host")
    return value.strip()


def _validate_menu_href(value: str) -> str:
    trimmed = value.strip()
    if trimmed.startswith("/") and not trimmed.startswith("//"):
        return trimmed
    parsed = urlparse(trimmed)
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return trimmed
    raise ValueError("Menu href must be a relative path starting with / or an http(s) URL")


SafeHttpUrl = Annotated[str | None, AfterValidator(_validate_safe_http_url)]
SafeMenuHref = Annotated[str, AfterValidator(_validate_menu_href)]


class AdminBaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra="forbid")


class AdminLoginRequest(AdminBaseSchema):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=255)


class AdminChangePasswordRequest(AdminBaseSchema):
    current_password: str = Field(min_length=1, max_length=255)
    new_password: str = Field(min_length=12, max_length=255)


class AdminUserSummary(AdminBaseSchema):
    id: UUID
    email: str
    full_name: str
    is_active: bool
    roles: list[str]
    permissions: list[str]
    last_login_at: datetime | None = None


class AdminAuthResponse(AdminBaseSchema):
    user: AdminUserSummary
    csrf_token: str


class WorkflowTransitionRequest(AdminBaseSchema):
    action: Literal[
        "submit_review",
        "approve",
        "request_changes",
        "publish",
        "unpublish",
        "archive",
    ]
    note: str | None = Field(default=None, max_length=500)


class AuditLogItem(AdminBaseSchema):
    id: UUID
    actor_user_id: UUID | None = None
    actor_email: str | None = None
    action: str
    entity_type: str
    entity_id: str | None = None
    summary: str | None = None
    before_data: dict[str, Any] | None = None
    after_data: dict[str, Any] | None = None
    ip_address: str | None = None
    created_at: datetime


class DashboardSummaryResponse(AdminBaseSchema):
    jobs_total: int
    jobs_published: int
    jobs_draft: int
    jobs_in_review: int
    jobs_deleted: int
    results_total: int
    results_published: int
    admit_cards_total: int
    admit_cards_published: int
    answer_keys_total: int
    answer_keys_published: int
    categories_total: int
    organizations_total: int
    departments_total: int
    recruitment_boards_total: int
    media_total: int
    pages_total: int
    users_total: int
    recent_audit_logs: list[AuditLogItem]


class JobTranslationInput(AdminBaseSchema):
    language: Literal["hi", "en"]
    title: str = Field(min_length=2, max_length=300)
    short_description: str | None = None
    detailed_description: str | None = None
    eligibility: dict[str, Any] | None = None
    selection_process: list[dict[str, Any]] | None = None
    exam_pattern: list[dict[str, Any]] | None = None
    syllabus: list[dict[str, Any]] | None = None
    important_instructions: list[str] | None = None
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=500)


class JobFeeInput(AdminBaseSchema):
    category_name: str = Field(min_length=1, max_length=100)
    amount: Decimal = Field(ge=0)
    currency: str = Field(default="INR", max_length=8)
    is_waived: bool = False
    payment_notes: str | None = Field(default=None, max_length=255)


class JobVacancyInput(AdminBaseSchema):
    post_name: str = Field(min_length=1, max_length=200)
    category_name: str | None = Field(default=None, max_length=100)
    state: str | None = Field(default=None, max_length=120)
    vacancy_count: int = Field(ge=0)


class JobDocumentInput(AdminBaseSchema):
    document_type: str = Field(min_length=1, max_length=40)
    title: str = Field(min_length=1, max_length=255)
    storage_key: str | None = Field(default=None, max_length=512)
    external_url: str | None = Field(default=None, max_length=500)
    language: str | None = Field(default=None, max_length=16)


class AdminJobUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    organization_id: UUID | None = None
    department_id: UUID | None = None
    recruitment_board_id: UUID | None = None
    category_id: UUID | None = None
    category_code: str = Field(default="OTHER", max_length=32)
    job_status: Literal[
        "UPCOMING",
        "APPLICATION_OPEN",
        "APPLICATION_CLOSED",
        "EXAM_SCHEDULED",
        "RESULT_DECLARED",
        "ARCHIVED",
    ] = "UPCOMING"
    total_vacancies: int | None = Field(default=None, ge=0)
    employment_type: str | None = Field(default=None, max_length=32)
    qualification: str | None = Field(default=None, max_length=160)
    state: str | None = Field(default=None, max_length=120)
    application_start_date: date | None = None
    application_end_date: date | None = None
    notification_date: date | None = None
    examination_date: date | None = None
    minimum_age: int | None = Field(default=None, ge=14, le=80)
    maximum_age: int | None = Field(default=None, ge=14, le=100)
    official_notification_url: SafeHttpUrl = Field(default=None, max_length=500)
    official_website_url: SafeHttpUrl = Field(default=None, max_length=500)
    apply_online_url: SafeHttpUrl = Field(default=None, max_length=500)
    translations: list[JobTranslationInput] = Field(min_length=1)
    fees: list[JobFeeInput] = Field(default_factory=list)
    vacancies: list[JobVacancyInput] = Field(default_factory=list)
    documents: list[JobDocumentInput] = Field(default_factory=list)


class AdminJobItem(AdminBaseSchema):
    id: UUID
    slug: str
    organization_id: UUID | None = None
    department_id: UUID | None = None
    recruitment_board_id: UUID | None = None
    category_id: UUID | None = None
    category_code: str
    job_status: str
    publication_status: str
    total_vacancies: int | None = None
    employment_type: str | None = None
    qualification: str | None = None
    state: str | None = None
    application_start_date: date | None = None
    application_end_date: date | None = None
    notification_date: date | None = None
    examination_date: date | None = None
    minimum_age: int | None = None
    maximum_age: int | None = None
    official_notification_url: str | None = None
    official_website_url: str | None = None
    apply_online_url: str | None = None
    published_at: datetime | None = None
    deleted_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    translations: list[JobTranslationInput] = Field(default_factory=list)
    fees: list[JobFeeInput] = Field(default_factory=list)
    vacancies: list[JobVacancyInput] = Field(default_factory=list)
    documents: list[JobDocumentInput] = Field(default_factory=list)


class ExamTranslationInput(AdminBaseSchema):
    language: Literal["hi", "en"]
    title: str = Field(min_length=2, max_length=300)
    description: str | None = None
    instructions: list[str] | None = None
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=500)


class ExamDocumentInput(AdminBaseSchema):
    document_type: str = Field(min_length=1, max_length=40)
    title: str = Field(min_length=1, max_length=255)
    storage_key: str | None = Field(default=None, max_length=512)
    external_url: str | None = Field(default=None, max_length=500)
    language: str | None = Field(default=None, max_length=16)


class ResultCutoffInput(AdminBaseSchema):
    category_name: str = Field(min_length=1, max_length=100)
    cutoff_value: Decimal
    maximum_marks: Decimal | None = None
    notes: str | None = Field(default=None, max_length=255)


class AdminResultUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str = Field(default="OTHER", max_length=32)
    examination_name: str = Field(min_length=2, max_length=255)
    examination_year: int | None = Field(default=None, ge=1950, le=2100)
    examination_stage: str | None = Field(default=None, max_length=120)
    result_type: str = Field(default="FINAL_RESULT", max_length=40)
    result_status: str = Field(default="UPCOMING", max_length=32)
    examination_date: date | None = None
    result_url: str | None = Field(default=None, max_length=500)
    official_website_url: str | None = Field(default=None, max_length=500)
    translations: list[ExamTranslationInput] = Field(min_length=1)
    documents: list[ExamDocumentInput] = Field(default_factory=list)
    cutoffs: list[ResultCutoffInput] = Field(default_factory=list)


class AdminResultItem(AdminBaseSchema):
    id: UUID
    slug: str
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    result_type: str
    result_status: str
    publication_status: str
    examination_date: date | None = None
    result_url: str | None = None
    official_website_url: str | None = None
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    translations: list[ExamTranslationInput] = Field(default_factory=list)
    documents: list[ExamDocumentInput] = Field(default_factory=list)
    cutoffs: list[ResultCutoffInput] = Field(default_factory=list)


class AdminAdmitCardUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str = Field(default="OTHER", max_length=32)
    examination_name: str = Field(min_length=2, max_length=255)
    examination_year: int | None = Field(default=None, ge=1950, le=2100)
    examination_stage: str | None = Field(default=None, max_length=120)
    admit_card_status: str = Field(default="UPCOMING", max_length=32)
    examination_date: date | None = None
    release_date: date | None = None
    download_url: str | None = Field(default=None, max_length=500)
    official_website_url: str | None = Field(default=None, max_length=500)
    translations: list[ExamTranslationInput] = Field(min_length=1)


class AdminAdmitCardItem(AdminBaseSchema):
    id: UUID
    slug: str
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    admit_card_status: str
    publication_status: str
    examination_date: date | None = None
    release_date: date | None = None
    download_url: str | None = None
    official_website_url: str | None = None
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    translations: list[ExamTranslationInput] = Field(default_factory=list)


class AdminAnswerKeyUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str = Field(default="OTHER", max_length=32)
    examination_name: str = Field(min_length=2, max_length=255)
    examination_year: int | None = Field(default=None, ge=1950, le=2100)
    examination_stage: str | None = Field(default=None, max_length=120)
    answer_key_status: str = Field(default="UPCOMING", max_length=32)
    examination_date: date | None = None
    release_date: date | None = None
    objection_deadline: date | None = None
    answer_key_url: str | None = Field(default=None, max_length=500)
    objection_url: str | None = Field(default=None, max_length=500)
    official_website_url: str | None = Field(default=None, max_length=500)
    translations: list[ExamTranslationInput] = Field(min_length=1)
    documents: list[ExamDocumentInput] = Field(default_factory=list)


class AdminAnswerKeyItem(AdminBaseSchema):
    id: UUID
    slug: str
    job_id: UUID | None = None
    organization_id: UUID | None = None
    category_code: str
    examination_name: str
    examination_year: int | None = None
    examination_stage: str | None = None
    answer_key_status: str
    publication_status: str
    examination_date: date | None = None
    release_date: date | None = None
    objection_deadline: date | None = None
    answer_key_url: str | None = None
    objection_url: str | None = None
    official_website_url: str | None = None
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    translations: list[ExamTranslationInput] = Field(default_factory=list)
    documents: list[ExamDocumentInput] = Field(default_factory=list)


class CategoryTranslationInput(AdminBaseSchema):
    language: Literal["hi", "en"]
    name: str = Field(min_length=1, max_length=160)
    description: str | None = None


class AdminCategoryUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    category_type: str = Field(default="EXAM", max_length=40)
    parent_id: UUID | None = None
    sort_order: int = Field(default=0, ge=0)
    is_active: bool = True
    translations: list[CategoryTranslationInput] = Field(min_length=1)


class AdminCategoryItem(AdminBaseSchema):
    id: UUID
    slug: str
    category_type: str
    parent_id: UUID | None = None
    sort_order: int
    is_active: bool
    translations: list[CategoryTranslationInput] = Field(default_factory=list)


class AdminOrganizationUpsert(AdminBaseSchema):
    name: str = Field(min_length=2, max_length=200)
    name_hi: str | None = Field(default=None, max_length=200)
    slug: str = Field(min_length=2, max_length=160)
    short_name: str | None = Field(default=None, max_length=64)
    description: str | None = None
    description_hi: str | None = None
    website_url: str | None = Field(default=None, max_length=500)
    logo_media_id: UUID | None = None
    is_active: bool = True


class AdminOrganizationItem(AdminOrganizationUpsert):
    id: UUID
    created_at: datetime
    updated_at: datetime


class AdminDepartmentUpsert(AdminBaseSchema):
    organization_id: UUID | None = None
    name: str = Field(min_length=2, max_length=200)
    name_hi: str | None = Field(default=None, max_length=200)
    slug: str = Field(min_length=2, max_length=160)
    description: str | None = None
    description_hi: str | None = None
    is_active: bool = True


class AdminDepartmentItem(AdminDepartmentUpsert):
    id: UUID
    created_at: datetime
    updated_at: datetime


class AdminRecruitmentBoardUpsert(AdminBaseSchema):
    organization_id: UUID | None = None
    name: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=160)
    website_url: str | None = Field(default=None, max_length=500)
    is_active: bool = True


class AdminRecruitmentBoardItem(AdminRecruitmentBoardUpsert):
    id: UUID
    created_at: datetime
    updated_at: datetime


class AdminMediaItem(AdminBaseSchema):
    id: UUID
    object_key: str
    original_filename: str
    content_type: str
    size_bytes: int
    is_private: bool
    created_at: datetime


class AdminPageUpsert(AdminBaseSchema):
    slug: str = Field(min_length=2, max_length=160)
    title_hi: str = Field(min_length=2, max_length=255)
    title_en: str = Field(min_length=2, max_length=255)
    content_hi: str | None = None
    content_en: str | None = None
    publication_status: str = Field(default="DRAFT", max_length=24)
    seo_title_hi: str | None = Field(default=None, max_length=255)
    seo_title_en: str | None = Field(default=None, max_length=255)
    seo_description_hi: str | None = Field(default=None, max_length=500)
    seo_description_en: str | None = Field(default=None, max_length=500)


class AdminPageItem(AdminPageUpsert):
    id: UUID
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class AdminMenuItemInput(AdminBaseSchema):
    label_hi: str = Field(min_length=1, max_length=120)
    label_en: str = Field(min_length=1, max_length=120)
    href: SafeMenuHref = Field(min_length=1, max_length=500)
    sort_order: int = Field(default=0, ge=0)
    is_active: bool = True
    open_in_new_tab: bool = False


class AdminMenuUpsert(AdminBaseSchema):
    code: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=255)
    items: list[AdminMenuItemInput] = Field(default_factory=list)


class AdminMenuResponse(AdminMenuUpsert):
    id: UUID
    created_at: datetime
    updated_at: datetime


class AdminSeoUpsert(AdminBaseSchema):
    route_pattern: str = Field(min_length=1, max_length=200)
    title_hi: str | None = Field(default=None, max_length=255)
    title_en: str | None = Field(default=None, max_length=255)
    description_hi: str | None = Field(default=None, max_length=500)
    description_en: str | None = Field(default=None, max_length=500)
    canonical_url: SafeHttpUrl = Field(default=None, max_length=500)
    og_image_url: SafeHttpUrl = Field(default=None, max_length=500)
    noindex: bool = False


class AdminSeoItem(AdminSeoUpsert):
    id: UUID
    created_at: datetime
    updated_at: datetime


class AdminUserCreate(AdminBaseSchema):
    email: str = Field(min_length=3, max_length=255)
    full_name: str = Field(min_length=2, max_length=160)
    password: str = Field(min_length=12, max_length=255)
    is_active: bool = True
    roles: list[str] = Field(min_length=1)


class AdminUserUpdate(AdminBaseSchema):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    is_active: bool | None = None
    roles: list[str] | None = None
    password: str | None = Field(default=None, min_length=12, max_length=255)


class AdminUserListItem(AdminBaseSchema):
    id: UUID
    email: str
    full_name: str
    is_active: bool
    roles: list[str]
    last_login_at: datetime | None = None
    created_at: datetime


class AdminRoleItem(AdminBaseSchema):
    id: UUID
    name: str
    description: str | None = None
    is_system: bool
    permissions: list[str]


class AdminRoleUpdate(AdminBaseSchema):
    description: str | None = Field(default=None, max_length=255)
    permissions: list[str]


class SystemSettingUpsert(AdminBaseSchema):
    key: str = Field(min_length=2, max_length=120)
    value_json: Any = None
    description: str | None = Field(default=None, max_length=500)
    is_public: bool = False


class SystemSettingItem(SystemSettingUpsert):
    id: UUID
    updated_at: datetime
