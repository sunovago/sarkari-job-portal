from sqlalchemy import asc, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.examination import AnswerKey, AnswerKeyTranslation
from app.repositories.interfaces.answer_key_repository import AnswerKeyRepository
from app.repositories.sqlalchemy.helpers import pick_translation
from app.schemas.answer_key import AnswerKeyDetail, AnswerKeyItem, AnswerKeyListParams
from app.schemas.common import CommonDocument


class SqlAlchemyAnswerKeyRepository(AnswerKeyRepository):
    """PostgreSQL/SQLAlchemy implementation of AnswerKeyRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _to_item(self, ak: AnswerKey, preferred_lang: str | None) -> AnswerKeyItem:
        tr, lang = pick_translation(ak.translations, preferred_lang)
        return AnswerKeyItem(
            id=str(ak.id),
            slug=ak.slug,
            title=tr.title if tr else ak.examination_name,
            organization=ak.organization.name if ak.organization else None,
            examination_name=ak.examination_name,
            examination_year=ak.examination_year,
            examination_stage=ak.examination_stage,
            category=ak.category_code,  # type: ignore[arg-type]
            answer_key_type=ak.answer_key_type,  # type: ignore[arg-type]
            answer_key_status=ak.answer_key_status,  # type: ignore[arg-type]
            published_at=ak.published_at.isoformat() if ak.published_at else None,
            objection_end_date=(
                ak.objection_end_date.isoformat() if ak.objection_end_date else None
            ),
            download_url=ak.download_url,
            language="en" if lang == "en" else "hi",
        )

    def _to_detail(self, ak: AnswerKey, preferred_lang: str | None) -> AnswerKeyDetail:
        base = self._to_item(ak, preferred_lang)
        tr, _ = pick_translation(ak.translations, preferred_lang)
        docs = [
            CommonDocument(
                id=str(d.id),
                title=d.title,
                document_type=d.document_type,
                url=d.external_url,
                language=d.language,  # type: ignore[arg-type]
            )
            for d in ak.documents
            if d.external_url
        ]
        return AnswerKeyDetail(
            **base.model_dump(),
            examination_date=ak.examination_date.isoformat() if ak.examination_date else None,
            provisional_release_date=(
                ak.provisional_release_date.isoformat() if ak.provisional_release_date else None
            ),
            objection_start_date=(
                ak.objection_start_date.isoformat() if ak.objection_start_date else None
            ),
            final_release_date=(
                ak.final_release_date.isoformat() if ak.final_release_date else None
            ),
            answer_key_documents=docs,
            objection_url=ak.objection_url,
            official_website_url=ak.official_website_url,
            short_description=tr.description if tr else None,
            instructions=tr.instructions or [] if tr else [],
            seo_title=tr.seo_title if tr else None,
            seo_description=tr.seo_description if tr else None,
        )

    async def list_published(
        self,
        params: AnswerKeyListParams,
    ) -> tuple[list[AnswerKeyItem], int]:
        stmt = select(AnswerKey).where(AnswerKey.publication_status == "PUBLISHED")
        if params.category:
            stmt = stmt.where(AnswerKey.category_code == params.category)
        if params.year:
            stmt = stmt.where(AnswerKey.examination_year == params.year)
        if params.type:
            stmt = stmt.where(AnswerKey.answer_key_type == params.type)
        if params.status:
            stmt = stmt.where(AnswerKey.answer_key_status == params.status)
        if params.search:
            term = f"%{params.search}%"
            stmt = stmt.where(
                AnswerKey.examination_name.ilike(term)
                | AnswerKey.translations.any(AnswerKeyTranslation.title.ilike(term))
            )

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = int((await self._session.execute(count_stmt)).scalar_one())

        sort_map = {
            "published_at": AnswerKey.published_at,
            "title": AnswerKey.examination_name,
            "examination_year": AnswerKey.examination_year,
        }
        sort_col = sort_map.get(params.sort_by, AnswerKey.published_at)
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
    ) -> AnswerKeyDetail | None:
        stmt = select(AnswerKey).where(
            AnswerKey.slug == slug,
            AnswerKey.publication_status == "PUBLISHED",
        )
        ak = (await self._session.execute(stmt)).scalar_one_or_none()
        if ak is None:
            return None
        return self._to_detail(ak, language)

    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[AnswerKeyItem]:
        stmt = (
            select(AnswerKey)
            .where(AnswerKey.publication_status == "PUBLISHED")
            .order_by(desc(AnswerKey.published_at))
            .limit(limit)
        )
        rows = (await self._session.execute(stmt)).scalars().unique().all()
        return [self._to_item(r, language) for r in rows]
