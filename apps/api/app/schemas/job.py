from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import LanguageCode, SafeHttpUrl, SortOrder

JobStatus = Literal[
    "UPCOMING",
    "APPLICATION_OPEN",
    "APPLICATION_CLOSED",
    "EXAM_SCHEDULED",
    "RESULT_DECLARED",
    "ARCHIVED",
]

JobCategory = Literal[
    "SSC",
    "RAILWAY",
    "BANKING",
    "UPSC",
    "STATE_GOVT",
    "POLICE",
    "TEACHING",
    "DEFENCE",
    "OTHER",
]

EmploymentType = Literal[
    "PERMANENT",
    "CONTRACT",
    "APPRENTICE",
    "DEPUTATION",
    "OTHER",
]

JobSortBy = Literal[
    "last_updated",
    "application_end_date",
    "application_start_date",
    "title",
]


class JobListParams(BaseModel):
    """Validated query parameters for listing jobs."""

    page: int = Field(default=1, ge=1, le=1000)
    limit: int = Field(default=12, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    category: JobCategory | None = None
    qualification: str | None = Field(default=None, max_length=80)
    state: str | None = Field(default=None, max_length=80)
    department: str | None = Field(default=None, max_length=120)
    organization: str | None = Field(default=None, max_length=120)
    employment_type: EmploymentType | None = None
    status: JobStatus | None = None
    sort_by: JobSortBy = "last_updated"
    sort_order: SortOrder = "desc"
    language: LanguageCode | None = None


class JobFeeItem(BaseModel):
    category: str
    amount: str
    is_waived: bool = False
    notes: str | None = None


class JobVacancyRow(BaseModel):
    label: str
    total: int | None = None
    general: int | None = None
    obc: int | None = None
    ews: int | None = None
    sc: int | None = None
    st: int | None = None
    pwd: int | None = None
    female: int | None = None


class JobSelectionStage(BaseModel):
    order: int
    name: str
    description: str | None = None


class JobExamPatternRow(BaseModel):
    stage: str
    subject: str
    questions: int | None = None
    max_marks: int | None = None
    duration: str | None = None
    negative_marking: str | None = None
    notes: str | None = None


class JobSyllabusSection(BaseModel):
    subject: str
    topics: list[str]
    subtopics: list[str] = Field(default_factory=list)


class JobImportantLink(BaseModel):
    label: str
    url: SafeHttpUrl
    type: Literal["notification", "apply", "website", "syllabus", "other"]


class JobListingItem(BaseModel):
    id: str
    slug: str
    title: str
    department: str | None = None
    organization: str | None = None
    recruitment_board: str | None = None
    category: JobCategory
    qualification: str | None = None
    location: str | None = None
    employment_type: EmploymentType | None = None
    total_vacancies: int | None = None
    application_start_date: str | None = None
    application_end_date: str | None = None
    last_updated: str | None = None
    published_at: str | None = None
    status: JobStatus
    short_description: str | None = None
    language: LanguageCode


class JobDetail(JobListingItem):
    fee: str | None = None
    fee_breakdown: list[JobFeeItem] = Field(default_factory=list)
    fee_payment_modes: list[str] = Field(default_factory=list)
    minimum_age: int | None = None
    maximum_age: int | None = None
    age_calculation_date: str | None = None
    age_relaxation: str | None = None
    age_relaxation_notes: list[str] = Field(default_factory=list)
    notification_date: str | None = None
    fee_payment_last_date: str | None = None
    correction_window: str | None = None
    admit_card_date: str | None = None
    exam_date: str | None = None
    vacancy_details: list[JobVacancyRow] = Field(default_factory=list)
    eligibility: dict[str, object] | None = None
    selection_process: list[JobSelectionStage] = Field(default_factory=list)
    exam_pattern: list[JobExamPatternRow] = Field(default_factory=list)
    syllabus: list[JobSyllabusSection] = Field(default_factory=list)
    syllabus_document_url: SafeHttpUrl = None
    required_documents: list[str] = Field(default_factory=list)
    important_instructions: list[str] = Field(default_factory=list)
    official_notification_url: SafeHttpUrl = None
    official_website_url: SafeHttpUrl = None
    apply_online_url: SafeHttpUrl = None
    additional_links: list[JobImportantLink] = Field(default_factory=list)
    seo_title: str | None = None
    seo_description: str | None = None
