from sqlalchemy import asc, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.examination import AdmitCard, AdmitCardTranslation
from app.repositories.interfaces.admit_card_repository import AdmitCardRepository
from app.repositories.sqlalchemy.helpers import pick_translation
from app.schemas.admit_card import AdmitCardDetail, AdmitCardItem, AdmitCardListParams


class SqlAlchemyAdmitCardRepository(AdmitCardRepository):
    """PostgreSQL/SQLAlchemy implementation of AdmitCardRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _to_item(self, ac: AdmitCard, preferred_lang: str | None) -> AdmitCardItem:
        tr, lang = pick_translation(ac.translations, preferred_lang)
        return AdmitCardItem(
            id=str(ac.id),
            slug=ac.slug,
            title=tr.title if tr else ac.examination_name,
            organization=ac.organization.name if ac.organization else None,
            examination_name=ac.examination_name,
            examination_year=ac.examination_year,
            examination_stage=ac.examination_stage,
            category=ac.category_code,  # type: ignore[arg-type]
            release_date=ac.release_date.isoformat() if ac.release_date else None,
            examination_date=ac.examination_date.isoformat() if ac.examination_date else None,
            admit_card_status=ac.admit_card_status,  # type: ignore[arg-type]
            download_url=ac.download_url,
            language="en" if lang == "en" else "hi",
        )

    def _to_detail(self, ac: AdmitCard, preferred_lang: str | None) -> AdmitCardDetail:
        base = self._to_item(ac, preferred_lang)
        tr, _ = pick_translation(ac.translations, preferred_lang)
        return AdmitCardDetail(
            **base.model_dump(),
            official_website_url=ac.official_website_url,
            short_description=tr.description if tr else None,
            instructions=tr.instructions or [] if tr else [],
            seo_title=tr.seo_title if tr else None,
            seo_description=tr.seo_description if tr else None,
        )

    async def list_published(
        self,
        params: AdmitCardListParams,
    ) -> tuple[list[AdmitCardItem], int]:
        stmt = select(AdmitCard).where(AdmitCard.publication_status == "PUBLISHED")
        if params.category:
            stmt = stmt.where(AdmitCard.category_code == params.category)
        if params.year:
            stmt = stmt.where(AdmitCard.examination_year == params.year)
        if params.status:
            stmt = stmt.where(AdmitCard.admit_card_status == params.status)
        if params.search:
            term = f"%{params.search}%"
            stmt = stmt.where(
                AdmitCard.examination_name.ilike(term)
                | AdmitCard.translations.any(AdmitCardTranslation.title.ilike(term))
            )

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = int((await self._session.execute(count_stmt)).scalar_one())

        sort_map = {
            "release_date": AdmitCard.release_date,
            "examination_date": AdmitCard.examination_date,
            "title": AdmitCard.examination_name,
        }
        sort_col = sort_map.get(params.sort_by, AdmitCard.release_date)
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
    ) -> AdmitCardDetail | None:
        stmt = select(AdmitCard).where(
            AdmitCard.slug == slug,
            AdmitCard.publication_status == "PUBLISHED",
        )
        ac = (await self._session.execute(stmt)).scalar_one_or_none()
        if ac is None:
            return None
        return self._to_detail(ac, language)

    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[AdmitCardItem]:
        stmt = (
            select(AdmitCard)
            .where(AdmitCard.publication_status == "PUBLISHED")
            .order_by(desc(AdmitCard.published_at))
            .limit(limit)
        )
        rows = (await self._session.execute(stmt)).scalars().unique().all()
        return [self._to_item(r, language) for r in rows]
