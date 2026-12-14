from sqlalchemy import asc, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.examination import Result, ResultTranslation
from app.repositories.interfaces.result_repository import ResultRepository
from app.repositories.sqlalchemy.helpers import pick_translation
from app.schemas.common import CommonDocument
from app.schemas.result import ResultCutoffRow, ResultDetail, ResultItem, ResultListParams


class SqlAlchemyResultRepository(ResultRepository):
    """PostgreSQL/SQLAlchemy implementation of ResultRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _to_item(self, res: Result, preferred_lang: str | None) -> ResultItem:
        tr, lang = pick_translation(res.translations, preferred_lang)
        return ResultItem(
            id=str(res.id),
            slug=res.slug,
            title=tr.title if tr else res.examination_name,
            organization=res.organization.name if res.organization else None,
            examination_name=res.examination_name,
            examination_year=res.examination_year,
            examination_stage=res.examination_stage,
            category=res.category_code,  # type: ignore[arg-type]
            result_type=res.result_type,  # type: ignore[arg-type]
            result_status=res.result_status,  # type: ignore[arg-type]
            examination_date=res.examination_date.isoformat() if res.examination_date else None,
            published_at=res.published_at.isoformat() if res.published_at else None,
            last_updated=res.updated_at.isoformat() if res.updated_at else None,
            result_url=res.result_url,
            language="en" if lang == "en" else "hi",
        )

    def _to_detail(self, res: Result, preferred_lang: str | None) -> ResultDetail:
        base = self._to_item(res, preferred_lang)
        tr, _ = pick_translation(res.translations, preferred_lang)
        docs = [
            CommonDocument(
                id=str(d.id),
                title=d.title,
                document_type=d.document_type,
                url=d.external_url,
                language=d.language,  # type: ignore[arg-type]
            )
            for d in res.documents
            if d.external_url
        ]
        cutoffs = [
            ResultCutoffRow(
                category=c.category_name,
                cutoff_marks=str(c.cutoff_value),
                notes=c.notes,
            )
            for c in res.cutoffs
        ]
        return ResultDetail(
            **base.model_dump(),
            official_website_url=res.official_website_url,
            short_description=tr.description if tr else None,
            important_instructions=tr.instructions or [] if tr else [],
            documents=docs,
            category_wise_cutoff=cutoffs,
            seo_title=tr.seo_title if tr else None,
            seo_description=tr.seo_description if tr else None,
        )

    async def list_published(self, params: ResultListParams) -> tuple[list[ResultItem], int]:
        stmt = select(Result).where(Result.publication_status == "PUBLISHED")
        if params.category:
            stmt = stmt.where(Result.category_code == params.category)
        if params.year:
            stmt = stmt.where(Result.examination_year == params.year)
        if params.type:
            stmt = stmt.where(Result.result_type == params.type)
        if params.status:
            stmt = stmt.where(Result.result_status == params.status)
        if params.search:
            term = f"%{params.search}%"
            stmt = stmt.where(
                Result.examination_name.ilike(term)
                | Result.translations.any(ResultTranslation.title.ilike(term))
            )

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = int((await self._session.execute(count_stmt)).scalar_one())

        sort_map = {
            "published_at": Result.published_at,
            "title": Result.examination_name,
            "examination_year": Result.examination_year,
        }
        sort_col = sort_map.get(params.sort_by, Result.published_at)
        order_fn = asc if params.sort_order == "asc" else desc

        offset = (params.page - 1) * params.limit
        rows = (
            (
                await self._session.execute(
                    stmt.order_by(order_fn(sort_col)).offset(offset).limit(params.limit)
                )
            )
            .scalars()
            .unique()
            .all()
        )
        return [self._to_item(r, params.language) for r in rows], total

    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ResultDetail | None:
        stmt = select(Result).where(
            Result.slug == slug,
            Result.publication_status == "PUBLISHED",
        )
        res = (await self._session.execute(stmt)).scalar_one_or_none()
        if res is None:
            return None
        return self._to_detail(res, language)

    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[ResultItem]:
        stmt = (
            select(Result)
            .where(Result.publication_status == "PUBLISHED")
            .order_by(desc(Result.published_at))
            .limit(limit)
        )
        rows = (await self._session.execute(stmt)).scalars().unique().all()
        return [self._to_item(r, language) for r in rows]
