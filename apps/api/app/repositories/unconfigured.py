from app.core.exceptions import PersistenceNotConfiguredException
from app.repositories.interfaces.admit_card_repository import AdmitCardRepository
from app.repositories.interfaces.answer_key_repository import AnswerKeyRepository
from app.repositories.interfaces.category_repository import CategoryRepository
from app.repositories.interfaces.job_repository import JobRepository
from app.repositories.interfaces.result_repository import ResultRepository
from app.repositories.interfaces.search_repository import SearchRepository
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
from app.schemas.job import JobDetail, JobListingItem, JobListParams
from app.schemas.result import ResultDetail, ResultItem, ResultListParams
from app.schemas.search import GlobalSearchParams, GlobalSearchResponse


class UnconfiguredJobRepository(JobRepository):
    async def list_published(self, params: JobListParams) -> tuple[list[JobListingItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> JobDetail | None:
        raise PersistenceNotConfiguredException()

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[JobListingItem]:
        raise PersistenceNotConfiguredException()


class UnconfiguredResultRepository(ResultRepository):
    async def list_published(self, params: ResultListParams) -> tuple[list[ResultItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> ResultDetail | None:
        raise PersistenceNotConfiguredException()

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[ResultItem]:
        raise PersistenceNotConfiguredException()


class UnconfiguredAdmitCardRepository(AdmitCardRepository):
    async def list_published(self, params: AdmitCardListParams) -> tuple[list[AdmitCardItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> AdmitCardDetail | None:
        raise PersistenceNotConfiguredException()

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[AdmitCardItem]:
        raise PersistenceNotConfiguredException()


class UnconfiguredAnswerKeyRepository(AnswerKeyRepository):
    async def list_published(self, params: AnswerKeyListParams) -> tuple[list[AnswerKeyItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_published_by_slug(
        self, slug: str, language: str | None = None
    ) -> AnswerKeyDetail | None:
        raise PersistenceNotConfiguredException()

    async def list_latest_published(
        self, limit: int = 12, language: str | None = None
    ) -> list[AnswerKeyItem]:
        raise PersistenceNotConfiguredException()


class UnconfiguredCategoryRepository(CategoryRepository):
    async def list_active_categories(
        self, category_type: CategoryType | None = None
    ) -> list[CategoryItem]:
        raise PersistenceNotConfiguredException()

    async def get_category_by_slug(self, slug: str) -> CategoryItem | None:
        raise PersistenceNotConfiguredException()

    async def get_category_content(
        self, slug: str, page: int = 1, limit: int = 12, language: str | None = None
    ) -> tuple[CategoryContentResponse, int]:
        raise PersistenceNotConfiguredException()

    async def list_organizations(
        self, page: int = 1, limit: int = 20
    ) -> tuple[list[OrganizationItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_organization_by_slug(self, slug: str) -> OrganizationItem | None:
        raise PersistenceNotConfiguredException()

    async def list_departments(
        self, page: int = 1, limit: int = 20
    ) -> tuple[list[DepartmentItem], int]:
        raise PersistenceNotConfiguredException()

    async def get_department_by_slug(self, slug: str) -> DepartmentItem | None:
        raise PersistenceNotConfiguredException()

    async def get_filter_metadata(self, content_type: str) -> FilterMetadataResponse:
        raise PersistenceNotConfiguredException()


class UnconfiguredSearchRepository(SearchRepository):
    async def search(self, params: GlobalSearchParams) -> tuple[GlobalSearchResponse, int]:
        raise PersistenceNotConfiguredException()
