import pytest
from pydantic import ValidationError

from app.schemas.common import PaginationMeta, is_valid_slug, validate_safe_http_url
from app.schemas.job import JobListParams
from app.schemas.search import GlobalSearchParams
from app.services.search_service import normalize_search_query


def test_pagination_meta_calculations() -> None:
    meta = PaginationMeta.build(page=2, limit=10, total=25)
    assert meta.total_pages == 3
    assert meta.has_next is True
    assert meta.has_previous is True

    empty_meta = PaginationMeta.build(page=1, limit=10, total=0)
    assert empty_meta.total_pages == 0
    assert empty_meta.has_next is False
    assert empty_meta.has_previous is False


def test_safe_http_url_validation() -> None:
    assert (
        validate_safe_http_url("https://ssc.gov.in/notice.pdf") == "https://ssc.gov.in/notice.pdf"
    )
    assert validate_safe_http_url("http://example.org") == "http://example.org"
    assert validate_safe_http_url("") is None
    assert validate_safe_http_url(None) is None

    for unsafe in ("javascript:alert(1)", "data:text/html,<script>", "ftp://files.local/a.pdf"):
        with pytest.raises(ValidationError if False else ValueError):
            validate_safe_http_url(unsafe)


def test_slug_validation() -> None:
    assert is_valid_slug("ssc-cgl-2026") is True
    assert is_valid_slug("../etc/passwd") is False
    assert is_valid_slug("Invalid Slug") is False


def test_job_list_params_validation() -> None:
    with pytest.raises(ValidationError):
        JobListParams(limit=500)
    with pytest.raises(ValidationError):
        JobListParams(sort_by="invalid_field")  # type: ignore[arg-type]


def test_search_query_normalization_and_bounds() -> None:
    assert normalize_search_query("  ssc   cgl  2026 ") == "ssc cgl 2026"
    assert normalize_search_query("   ") is None
    with pytest.raises(ValidationError):
        GlobalSearchParams(q="x" * 121)
