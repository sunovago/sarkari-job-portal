from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.session import get_db_session
from app.models.admin import CmsPage, SeoSetting
from app.models.content import ContentEntry
from app.models.examination import AdmitCard, AnswerKey, Result
from app.models.job import Job
from app.models.taxonomy import Category
from app.schemas.common import ApiResponse
from app.schemas.seo import PublicSeoOverride, SitemapEntityEntry, SitemapFeedResponse

router = APIRouter(prefix="/seo", tags=["Public SEO"])


@router.get("/sitemap-feed", response_model=ApiResponse[SitemapFeedResponse])
async def get_sitemap_feed(
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[SitemapFeedResponse]:
    """Return published, non-deleted, indexable slugs and timestamps for XML sitemaps."""
    jobs_rows = (
        (
            await db.execute(
                select(Job)
                .options(selectinload(Job.translations))
                .where(Job.publication_status == "PUBLISHED", Job.deleted_at.is_(None))
                .order_by(Job.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    jobs = [
        SitemapEntityEntry(
            slug=j.slug,
            updated_at=j.updated_at,
            languages=sorted({t.language for t in j.translations}) or ["hi", "en"],
        )
        for j in jobs_rows
    ]

    results_rows = (
        (
            await db.execute(
                select(Result)
                .options(selectinload(Result.translations))
                .where(Result.publication_status == "PUBLISHED")
                .order_by(Result.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    results = [
        SitemapEntityEntry(
            slug=r.slug,
            updated_at=r.updated_at,
            languages=sorted({t.language for t in r.translations}) or ["hi", "en"],
        )
        for r in results_rows
    ]

    ac_rows = (
        (
            await db.execute(
                select(AdmitCard)
                .options(selectinload(AdmitCard.translations))
                .where(AdmitCard.publication_status == "PUBLISHED")
                .order_by(AdmitCard.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    admit_cards = [
        SitemapEntityEntry(
            slug=a.slug,
            updated_at=a.updated_at,
            languages=sorted({t.language for t in a.translations}) or ["hi", "en"],
        )
        for a in ac_rows
    ]

    ak_rows = (
        (
            await db.execute(
                select(AnswerKey)
                .options(selectinload(AnswerKey.translations))
                .where(AnswerKey.publication_status == "PUBLISHED")
                .order_by(AnswerKey.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    answer_keys = [
        SitemapEntityEntry(
            slug=ak.slug,
            updated_at=ak.updated_at,
            languages=sorted({t.language for t in ak.translations}) or ["hi", "en"],
        )
        for ak in ak_rows
    ]

    cat_rows = (
        (
            await db.execute(
                select(Category)
                .options(selectinload(Category.translations))
                .where(Category.is_active.is_(True))
                .order_by(Category.slug.asc())
            )
        )
        .scalars()
        .all()
    )
    categories = [
        SitemapEntityEntry(
            slug=c.slug,
            updated_at=c.updated_at,
            languages=sorted({t.language for t in c.translations}) or ["hi", "en"],
            category_type=c.category_type,
        )
        for c in cat_rows
    ]

    page_rows = (
        (
            await db.execute(
                select(CmsPage)
                .where(CmsPage.publication_status == "PUBLISHED")
                .order_by(CmsPage.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    pages = [
        SitemapEntityEntry(
            slug=p.slug,
            updated_at=p.updated_at,
            languages=["hi", "en"],
        )
        for p in page_rows
    ]

    dynamic_rows = (
        (
            await db.execute(
                select(ContentEntry)
                .options(selectinload(ContentEntry.translations))
                .where(
                    ContentEntry.publication_status == "PUBLISHED",
                    ContentEntry.deleted_at.is_(None),
                )
                .order_by(ContentEntry.updated_at.desc())
            )
        )
        .scalars()
        .unique()
        .all()
    )
    dynamic_content = [
        SitemapEntityEntry(
            slug=d.slug,
            updated_at=d.updated_at,
            languages=sorted({t.language for t in d.translations if t.is_published})
            or ["hi", "en"],
            route_prefix=d.content_type.route_prefix if d.content_type else "",
        )
        for d in dynamic_rows
    ]

    noindex_rows = (
        (await db.execute(select(SeoSetting.route_pattern).where(SeoSetting.noindex.is_(True))))
        .scalars()
        .all()
    )

    return ApiResponse(
        data=SitemapFeedResponse(
            jobs=jobs,
            results=results,
            admit_cards=admit_cards,
            answer_keys=answer_keys,
            categories=categories,
            pages=pages,
            dynamic_content=dynamic_content,
            noindex_routes=list(noindex_rows),
        )
    )


@router.get("/resolve", response_model=ApiResponse[PublicSeoOverride | None])
async def resolve_seo_override(
    route_pattern: Annotated[str, Query(min_length=1, max_length=200)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[PublicSeoOverride | None]:
    """Return admin-configured SEO override for a public route pattern if defined."""
    row = (
        await db.execute(select(SeoSetting).where(SeoSetting.route_pattern == route_pattern))
    ).scalar_one_or_none()
    return ApiResponse(data=PublicSeoOverride.model_validate(row) if row else None)
