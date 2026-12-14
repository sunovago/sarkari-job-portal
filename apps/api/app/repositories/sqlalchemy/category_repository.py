from sqlalchemy import asc, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.taxonomy import Category, Department, Organization
from app.repositories.interfaces.category_repository import CategoryRepository
from app.repositories.sqlalchemy.admit_card_repository import SqlAlchemyAdmitCardRepository
from app.repositories.sqlalchemy.answer_key_repository import SqlAlchemyAnswerKeyRepository
from app.repositories.sqlalchemy.job_repository import SqlAlchemyJobRepository
from app.repositories.sqlalchemy.result_repository import SqlAlchemyResultRepository
from app.schemas.admit_card import AdmitCardListParams
from app.schemas.answer_key import AnswerKeyListParams
from app.schemas.category import (
    CategoryContentResponse,
    CategoryItem,
    CategoryType,
    DepartmentItem,
    FilterMetadataResponse,
    OrganizationItem,
)
from app.schemas.common import LocalizedText
from app.schemas.job import JobListParams
from app.schemas.result import ResultListParams


class SqlAlchemyCategoryRepository(CategoryRepository):
    """PostgreSQL/SQLAlchemy implementation of CategoryRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _to_category_item(self, cat: Category) -> CategoryItem:
        by_lang = {t.language: t for t in cat.translations}
        hi = by_lang.get("hi")
        en = by_lang.get("en")
        default_name = (en.name if en else None) or (hi.name if hi else None) or cat.slug
        default_desc = (en.description if en else None) or (hi.description if hi else None) or ""
        return CategoryItem(
            id=str(cat.id),
            slug=cat.slug,
            name=default_name,
            localized_name=LocalizedText(
                hi=hi.name if hi else default_name,
                en=en.name if en else default_name,
            ),
            description=default_desc,
            localized_description=LocalizedText(
                hi=(hi.description if hi and hi.description else default_desc),
                en=(en.description if en and en.description else default_desc),
            ),
            type=cat.category_type,  # type: ignore[arg-type]
            parent_id=str(cat.parent_id) if cat.parent_id else None,
            icon=cat.icon,
            display_order=cat.display_order,
            is_featured=cat.is_featured,
            is_active=cat.is_active,
        )

    async def list_active_categories(
        self,
        category_type: CategoryType | None = None,
    ) -> list[CategoryItem]:
        stmt = (
            select(Category)
            .options(selectinload(Category.translations))
            .where(Category.is_active.is_(True))
            .order_by(asc(Category.display_order), asc(Category.slug))
        )
        if category_type:
            stmt = stmt.where(Category.category_type == category_type)
        rows = (await self._session.execute(stmt)).scalars().unique().all()
        return [self._to_category_item(r) for r in rows]

    async def get_category_by_slug(self, slug: str) -> CategoryItem | None:
        stmt = (
            select(Category)
            .options(selectinload(Category.translations))
            .where(Category.slug == slug, Category.is_active.is_(True))
        )
        row = (await self._session.execute(stmt)).scalar_one_or_none()
        return self._to_category_item(row) if row else None

    async def get_category_content(
        self,
        slug: str,
        page: int = 1,
        limit: int = 12,
        language: str | None = None,
    ) -> tuple[CategoryContentResponse, int]:
        lang = "en" if language == "en" else "hi"
        category_code = (
            slug.upper()
            if slug.upper()
            in {
                "SSC",
                "RAILWAY",
                "BANKING",
                "UPSC",
                "STATE_GOVT",
                "POLICE",
                "TEACHING",
                "DEFENCE",
            }
            else None
        )

        jobs, j_total = await SqlAlchemyJobRepository(self._session).list_published(
            JobListParams(
                page=page,
                limit=limit,
                category=category_code,  # type: ignore[arg-type]
                state=None if category_code else slug,
                language=lang,  # type: ignore[arg-type]
            )
        )
        results, r_total = await SqlAlchemyResultRepository(self._session).list_published(
            ResultListParams(
                page=page,
                limit=limit,
                category=category_code,  # type: ignore[arg-type]
                language=lang,  # type: ignore[arg-type]
            )
        )
        admit_cards, ac_total = await SqlAlchemyAdmitCardRepository(self._session).list_published(
            AdmitCardListParams(
                page=page,
                limit=limit,
                category=category_code,  # type: ignore[arg-type]
                language=lang,  # type: ignore[arg-type]
            )
        )
        answer_keys, ak_total = await SqlAlchemyAnswerKeyRepository(self._session).list_published(
            AnswerKeyListParams(
                page=page,
                limit=limit,
                category=category_code,  # type: ignore[arg-type]
                language=lang,  # type: ignore[arg-type]
            )
        )
        return (
            CategoryContentResponse(
                category_slug=slug,
                jobs=jobs,
                results=results,
                admit_cards=admit_cards,
                answer_keys=answer_keys,
            ),
            j_total + r_total + ac_total + ak_total,
        )

    async def list_organizations(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[OrganizationItem], int]:
        stmt = select(Organization).where(Organization.is_active.is_(True))
        total = int(
            (
                await self._session.execute(select(func.count()).select_from(stmt.subquery()))
            ).scalar_one()
        )
        rows = (
            (
                await self._session.execute(
                    stmt.order_by(asc(Organization.name)).offset((page - 1) * limit).limit(limit)
                )
            )
            .scalars()
            .all()
        )
        items = [
            OrganizationItem(
                id=str(o.id),
                slug=o.slug,
                name=o.name,
                localized_name=LocalizedText(hi=o.name_hi or o.name, en=o.name),
                short_name=o.short_name,
                description=o.description,
                localized_description=LocalizedText(
                    hi=o.description_hi or o.description or "",
                    en=o.description or "",
                ),
                official_website=o.website_url,
                is_active=o.is_active,
            )
            for o in rows
        ]
        return items, total

    async def get_organization_by_slug(self, slug: str) -> OrganizationItem | None:
        stmt = select(Organization).where(
            Organization.slug == slug, Organization.is_active.is_(True)
        )
        o = (await self._session.execute(stmt)).scalar_one_or_none()
        if o is None:
            return None
        return OrganizationItem(
            id=str(o.id),
            slug=o.slug,
            name=o.name,
            localized_name=LocalizedText(hi=o.name_hi or o.name, en=o.name),
            short_name=o.short_name,
            description=o.description,
            localized_description=LocalizedText(
                hi=o.description_hi or o.description or "",
                en=o.description or "",
            ),
            official_website=o.website_url,
            is_active=o.is_active,
        )

    async def list_departments(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[DepartmentItem], int]:
        stmt = select(Department).where(Department.is_active.is_(True))
        total = int(
            (
                await self._session.execute(select(func.count()).select_from(stmt.subquery()))
            ).scalar_one()
        )
        rows = (
            (
                await self._session.execute(
                    stmt.order_by(asc(Department.name)).offset((page - 1) * limit).limit(limit)
                )
            )
            .scalars()
            .all()
        )
        items = [
            DepartmentItem(
                id=str(d.id),
                slug=d.slug,
                name=d.name,
                localized_name=LocalizedText(hi=d.name_hi or d.name, en=d.name),
                description=d.description,
                localized_description=LocalizedText(
                    hi=d.description_hi or d.description or "",
                    en=d.description or "",
                ),
                is_active=d.is_active,
            )
            for d in rows
        ]
        return items, total

    async def get_department_by_slug(self, slug: str) -> DepartmentItem | None:
        stmt = select(Department).where(Department.slug == slug, Department.is_active.is_(True))
        d = (await self._session.execute(stmt)).scalar_one_or_none()
        if d is None:
            return None
        return DepartmentItem(
            id=str(d.id),
            slug=d.slug,
            name=d.name,
            localized_name=LocalizedText(hi=d.name_hi or d.name, en=d.name),
            description=d.description,
            localized_description=LocalizedText(
                hi=d.description_hi or d.description or "",
                en=d.description or "",
            ),
            is_active=d.is_active,
        )

    async def get_filter_metadata(self, content_type: str) -> FilterMetadataResponse:
        return FilterMetadataResponse(content_type=content_type, groups=[])
