from collections.abc import AsyncGenerator

import pytest
from httpx import ASGITransport, AsyncClient

from app.api.dependencies import (
    get_admit_card_repository,
    get_answer_key_repository,
    get_category_repository,
    get_job_repository,
    get_result_repository,
    get_search_repository,
)
from app.main import create_app
from app.repositories.interfaces.admit_card_repository import AdmitCardRepository
from app.repositories.interfaces.answer_key_repository import AnswerKeyRepository
from app.repositories.interfaces.category_repository import CategoryRepository
from app.repositories.interfaces.job_repository import JobRepository
from app.repositories.interfaces.result_repository import ResultRepository
from app.repositories.interfaces.search_repository import SearchRepository
from app.repositories.unconfigured import UnconfiguredJobRepository
from app.schemas.admit_card import AdmitCardDetail, AdmitCardItem, AdmitCardListParams
from app.schemas.answer_key import AnswerKeyDetail, AnswerKeyItem, AnswerKeyListParams
from app.schemas.category import (
    CategoryContentResponse,
    CategoryItem,
    CategoryType,
    DepartmentItem,
    FilterMetadataResponse,
    OrganizationItem,
)
from app.schemas.common import LocalizedText
from app.schemas.job import JobDetail, JobListingItem, JobListParams
from app.schemas.result import ResultDetail, ResultItem, ResultListParams
from app.schemas.search import GlobalSearchParams, GlobalSearchResponse


class StubJobRepository(JobRepository):
    def __init__(self, items: list[JobListingItem] | None = None) -> None:
        self._items = items or []
        self.last_params: JobListParams | None = None

    async def list_published(self, params: JobListParams) -> tuple[list[JobListingItem], int]:
        self.last_params = params
        return self._items, len(self._items)

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> JobDetail | None:
        return None

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[JobListingItem]:
        return self._items[:limit]


class StubResultRepository(ResultRepository):
    async def list_published(self, params: ResultListParams) -> tuple[list[ResultItem], int]:
        return [], 0

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> ResultDetail | None:
        return None

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[ResultItem]:
        return []


class StubAdmitCardRepository(AdmitCardRepository):
    async def list_published(self, params: AdmitCardListParams) -> tuple[list[AdmitCardItem], int]:
        return [], 0

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> AdmitCardDetail | None:
        return None

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[AdmitCardItem]:
        return []


class StubAnswerKeyRepository(AnswerKeyRepository):
    async def list_published(self, params: AnswerKeyListParams) -> tuple[list[AnswerKeyItem], int]:
        return [], 0

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> AnswerKeyDetail | None:
        return None

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[AnswerKeyItem]:
        return []


class StubCategoryRepository(CategoryRepository):
    async def list_active_categories(
        self, category_type: CategoryType | None = None
    ) -> list[CategoryItem]:
        return [
            CategoryItem(
                id="cat-1",
                slug="ssc",
                name="SSC",
                localized_name=LocalizedText(hi="SSC", en="SSC"),
                description="SSC Exams",
                localized_description=LocalizedText(hi="SSC परीक्षाएं", en="SSC Exams"),
                type="EXAMINATION",
            )
        ]

    async def get_category_by_slug(self, slug: str) -> CategoryItem | None:
        return None

    async def get_category_content(
        self, slug: str, page: int = 1, limit: int = 12, language: str | None = None
    ) -> tuple[CategoryContentResponse, int]:
        return CategoryContentResponse(category_slug=slug), 0

    async def list_organizations(
        self, page: int = 1, limit: int = 20
    ) -> tuple[list[OrganizationItem], int]:
        return [], 0

    async def get_organization_by_slug(self, slug: str) -> OrganizationItem | None:
        return None

    async def list_departments(
        self, page: int = 1, limit: int = 20
    ) -> tuple[list[DepartmentItem], int]:
        return [], 0

    async def get_department_by_slug(self, slug: str) -> DepartmentItem | None:
        return None

    async def get_filter_metadata(self, content_type: str) -> FilterMetadataResponse:
        return FilterMetadataResponse(content_type=content_type, groups=[])


class StubSearchRepository(SearchRepository):
    def __init__(self) -> None:
        self.last_params: GlobalSearchParams | None = None

    async def search(self, params: GlobalSearchParams) -> tuple[GlobalSearchResponse, int]:
        self.last_params = params
        return GlobalSearchResponse(query=params.q or ""), 0


@pytest.fixture
async def stubbed_client() -> AsyncGenerator[
    tuple[AsyncClient, StubJobRepository, StubSearchRepository],
    None,
]:
    app = create_app()
    job_repo = StubJobRepository()
    search_repo = StubSearchRepository()

    app.dependency_overrides[get_job_repository] = lambda: job_repo
    app.dependency_overrides[get_result_repository] = lambda: StubResultRepository()
    app.dependency_overrides[get_admit_card_repository] = lambda: StubAdmitCardRepository()
    app.dependency_overrides[get_answer_key_repository] = lambda: StubAnswerKeyRepository()
    app.dependency_overrides[get_category_repository] = lambda: StubCategoryRepository()
    app.dependency_overrides[get_search_repository] = lambda: search_repo

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client, job_repo, search_repo


@pytest.mark.asyncio
async def test_unconfigured_persistence_returns_503_not_fake_data() -> None:
    app = create_app()
    app.dependency_overrides[get_job_repository] = lambda: UnconfiguredJobRepository()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as test_client:
        response = await test_client.get("/api/v1/jobs")
    assert response.status_code == 503
    body = response.json()
    assert body["error"]["error_code"] == "PERSISTENCE_NOT_CONFIGURED"
    assert "X-Request-ID" in response.headers


@pytest.mark.asyncio
async def test_jobs_endpoints_empty_and_404_and_validation(
    stubbed_client: tuple[AsyncClient, StubJobRepository, StubSearchRepository],
) -> None:
    client, job_repo, _ = stubbed_client

    res = await client.get("/api/v1/jobs?page=2&limit=10&sort_by=title&sort_order=asc&language=hi")
    assert res.status_code == 200
    payload = res.json()
    assert payload["success"] is True
    assert payload["data"] == []
    assert payload["meta"]["page"] == 2
    assert payload["meta"]["total"] == 0
    assert job_repo.last_params is not None
    assert job_repo.last_params.sort_by == "title"
    assert job_repo.last_params.language == "hi"

    latest = await client.get("/api/v1/jobs/latest?limit=5")
    assert latest.status_code == 200

    missing = await client.get("/api/v1/jobs/non-existent-slug")
    assert missing.status_code == 404
    assert missing.json()["error"]["error_code"] == "JOB_NOT_FOUND"

    bad_slug = await client.get("/api/v1/jobs/INVALID_SLUG!")
    assert bad_slug.status_code == 422

    bad_limit = await client.get("/api/v1/jobs?limit=999")
    assert bad_limit.status_code == 422


@pytest.mark.asyncio
async def test_results_admit_cards_answer_keys_endpoints(
    stubbed_client: tuple[AsyncClient, StubJobRepository, StubSearchRepository],
) -> None:
    client, _, _ = stubbed_client

    for path in (
        "/api/v1/results",
        "/api/v1/results/latest",
        "/api/v1/admit-cards",
        "/api/v1/admit-cards/latest",
        "/api/v1/answer-keys",
        "/api/v1/answer-keys/latest",
    ):
        resp = await client.get(path)
        assert resp.status_code == 200
        assert resp.json()["success"] is True

    for missing_path in (
        "/api/v1/results/missing-res",
        "/api/v1/admit-cards/missing-ac",
        "/api/v1/answer-keys/missing-ak",
    ):
        resp = await client.get(missing_path)
        assert resp.status_code == 404


@pytest.mark.asyncio
async def test_categories_search_filters_org_dept_endpoints(
    stubbed_client: tuple[AsyncClient, StubJobRepository, StubSearchRepository],
) -> None:
    client, _, search_repo = stubbed_client

    cats = await client.get("/api/v1/categories")
    assert cats.status_code == 200
    assert len(cats.json()["data"]) == 1

    cat_content = await client.get("/api/v1/categories/ssc/content?page=1&limit=10")
    assert cat_content.status_code == 200

    search = await client.get("/api/v1/search?q=%20ssc%20%20cgl%20&type=jobs&language=en")
    assert search.status_code == 200
    assert search_repo.last_params is not None
    assert search_repo.last_params.q == "ssc cgl"

    oversized_search = await client.get(f"/api/v1/search?q={'a' * 150}")
    assert oversized_search.status_code == 422

    filters = await client.get("/api/v1/filters/jobs")
    assert filters.status_code == 200

    orgs = await client.get("/api/v1/organizations")
    assert orgs.status_code == 200

    depts = await client.get("/api/v1/departments")
    assert depts.status_code == 200


@pytest.mark.asyncio
async def test_openapi_schema_includes_p6_routes(client: AsyncClient) -> None:
    response = await client.get("/api/v1/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    for expected in (
        "/api/v1/health",
        "/api/v1/jobs",
        "/api/v1/jobs/{slug}",
        "/api/v1/results",
        "/api/v1/admit-cards",
        "/api/v1/answer-keys",
        "/api/v1/categories",
        "/api/v1/search",
        "/api/v1/filters",
        "/api/v1/organizations",
        "/api/v1/departments",
    ):
        assert expected in paths
