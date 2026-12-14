import math
import re
from typing import Annotated, Any, Literal
from urllib.parse import urlparse

from pydantic import AfterValidator, BaseModel, Field

SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
_SAFE_SLUG_RE = re.compile(SLUG_PATTERN)

LanguageCode = Literal["hi", "en"]
SortOrder = Literal["asc", "desc"]


def validate_safe_http_url(value: str | None) -> str | None:
    """Allow only valid HTTP or HTTPS URLs; reject javascript:, data:, etc."""
    if value is None:
        return None
    trimmed = value.strip()
    if not trimmed:
        return None
    parsed = urlparse(trimmed)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must use http or https scheme with a valid host.")
    return trimmed


SafeHttpUrl = Annotated[str | None, AfterValidator(validate_safe_http_url)]


def is_valid_slug(slug: str) -> bool:
    """Validate lowercase kebab-case slug."""
    return bool(slug) and len(slug) <= 160 and bool(_SAFE_SLUG_RE.match(slug))


class PaginationMeta(BaseModel):
    """Standard pagination metadata."""

    page: int = Field(ge=1)
    limit: int = Field(ge=1, le=100)
    total: int = Field(ge=0)
    total_pages: int = Field(ge=0)
    has_next: bool
    has_previous: bool

    @classmethod
    def build(cls, *, page: int, limit: int, total: int) -> "PaginationMeta":
        total_pages = math.ceil(total / limit) if total > 0 else 0
        return cls(
            page=page,
            limit=limit,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_previous=page > 1 and total_pages > 0,
        )


class ApiResponse[T](BaseModel):
    """Standard success response envelope."""

    success: bool = True
    data: T
    message: str = "OK"
    meta: PaginationMeta | dict[str, Any] | None = None


class ErrorDetail(BaseModel):
    """Standard error payload."""

    code: str
    error_code: str
    message: str
    request_id: str | None = None
    details: Any = None


class ErrorResponse(BaseModel):
    """Standard error response envelope."""

    error: ErrorDetail


class LocalizedText(BaseModel):
    """Bilingual text container."""

    hi: str
    en: str


class CommonDocument(BaseModel):
    """Shared official document reference."""

    id: str
    title: str
    document_type: str
    url: SafeHttpUrl
    language: Literal["hi", "en", "bilingual"] | None = None
    published_at: str | None = None
    file_format: str | None = None
    file_size: str | None = None


class RelatedExaminationRef(BaseModel):
    """Cross-module examination reference."""

    slug: str
    title: str
    module: Literal["job", "result", "admit_card", "answer_key"]
