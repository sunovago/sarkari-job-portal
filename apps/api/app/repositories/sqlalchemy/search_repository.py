from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.interfaces.search_repository import SearchRepository
from app.repositories.sqlalchemy.admit_card_repository import SqlAlchemyAdmitCardRepository
from app.repositories.sqlalchemy.answer_key_repository import SqlAlchemyAnswerKeyRepository
from app.repositories.sqlalchemy.job_repository import SqlAlchemyJobRepository
from app.repositories.sqlalchemy.result_repository import SqlAlchemyResultRepository
from app.schemas.admit_card import AdmitCardListParams
from app.schemas.answer_key import AnswerKeyListParams
from app.schemas.job import JobListParams
from app.schemas.result import ResultListParams
from app.schemas.search import GlobalSearchParams, GlobalSearchResponse


class SqlAlchemySearchRepository(SearchRepository):
    """PostgreSQL/SQLAlchemy implementation of SearchRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def search(self, params: GlobalSearchParams) -> tuple[GlobalSearchResponse, int]:
        jobs = []
        results = []
        admit_cards = []
        answer_keys = []
        total = 0

        if params.type in {"all", "jobs"}:
            j_items, j_total = await SqlAlchemyJobRepository(self._session).list_published(
                JobListParams(
                    page=params.page,
                    limit=params.limit,
                    search=params.q,
                    category=params.examination_category,
                    qualification=params.qualification,
                    state=params.state,
                    department=params.department,
                    organization=params.organization,
                    employment_type=params.employment_type,
                    language=params.language,
                )
            )
            jobs = j_items
            total += j_total

        if params.type in {"all", "results"}:
            r_items, r_total = await SqlAlchemyResultRepository(self._session).list_published(
                ResultListParams(
                    page=params.page,
                    limit=params.limit,
                    search=params.q,
                    organization=params.organization,
                    category=params.examination_category,
                    year=params.year,
                    language=params.language,
                )
            )
            results = r_items
            total += r_total

        if params.type in {"all", "admit_cards"}:
            ac_items, ac_total = await SqlAlchemyAdmitCardRepository(self._session).list_published(
                AdmitCardListParams(
                    page=params.page,
                    limit=params.limit,
                    search=params.q,
                    organization=params.organization,
                    category=params.examination_category,
                    year=params.year,
                    language=params.language,
                )
            )
            admit_cards = ac_items
            total += ac_total

        if params.type in {"all", "answer_keys"}:
            ak_items, ak_total = await SqlAlchemyAnswerKeyRepository(self._session).list_published(
                AnswerKeyListParams(
                    page=params.page,
                    limit=params.limit,
                    search=params.q,
                    organization=params.organization,
                    category=params.examination_category,
                    year=params.year,
                    language=params.language,
                )
            )
            answer_keys = ak_items
            total += ak_total

        return (
            GlobalSearchResponse(
                query=params.q or "",
                jobs=jobs,
                results=results,
                admit_cards=admit_cards,
                answer_keys=answer_keys,
            ),
            total,
        )
