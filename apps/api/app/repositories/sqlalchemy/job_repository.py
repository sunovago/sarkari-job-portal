from sqlalchemy import asc, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.job import Job, JobTranslation
from app.repositories.interfaces.job_repository import JobRepository
from app.repositories.sqlalchemy.helpers import pick_translation
from app.schemas.job import (
    JobDetail,
    JobFeeItem,
    JobImportantLink,
    JobListingItem,
    JobListParams,
)


class SqlAlchemyJobRepository(JobRepository):
    """PostgreSQL/SQLAlchemy implementation of JobRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _to_listing_item(self, job: Job, preferred_lang: str | None) -> JobListingItem:
        tr, lang = pick_translation(job.translations, preferred_lang)
        return JobListingItem(
            id=str(job.id),
            slug=job.slug,
            title=tr.title if tr else job.slug,
            department=job.department.name if job.department else None,
            organization=job.organization.name if job.organization else None,
            recruitment_board=job.recruitment_board.name if job.recruitment_board else None,
            category=job.category_code,  # type: ignore[arg-type]
            qualification=job.qualification,
            location=job.state,
            employment_type=job.employment_type,  # type: ignore[arg-type]
            total_vacancies=job.total_vacancies,
            application_start_date=(
                job.application_start_date.isoformat() if job.application_start_date else None
            ),
            application_end_date=(
                job.application_end_date.isoformat() if job.application_end_date else None
            ),
            last_updated=job.updated_at.isoformat() if job.updated_at else None,
            published_at=job.published_at.isoformat() if job.published_at else None,
            status=job.job_status,  # type: ignore[arg-type]
            short_description=tr.short_description if tr else None,
            language="en" if lang == "en" else "hi",
        )

    def _to_detail(self, job: Job, preferred_lang: str | None) -> JobDetail:
        base = self._to_listing_item(job, preferred_lang)
        tr, _ = pick_translation(job.translations, preferred_lang)
        fees = [
            JobFeeItem(
                category=f.category_name,
                amount=f"{f.currency} {f.amount}",
                is_waived=f.is_waived,
                notes=f.payment_notes,
            )
            for f in job.fees
        ]
        additional_links = [
            JobImportantLink(
                label=d.title,
                url=d.external_url,
                type="notification" if d.document_type == "NOTIFICATION" else "other",
            )
            for d in job.documents
            if d.external_url
        ]
        return JobDetail(
            **base.model_dump(),
            fee_breakdown=fees,
            minimum_age=job.minimum_age,
            maximum_age=job.maximum_age,
            notification_date=job.notification_date.isoformat() if job.notification_date else None,
            exam_date=job.examination_date.isoformat() if job.examination_date else None,
            eligibility=tr.eligibility if tr else None,
            selection_process=tr.selection_process or [] if tr else [],  # type: ignore[arg-type]
            exam_pattern=tr.exam_pattern or [] if tr else [],  # type: ignore[arg-type]
            syllabus=tr.syllabus or [] if tr else [],  # type: ignore[arg-type]
            important_instructions=tr.important_instructions or [] if tr else [],
            official_notification_url=job.official_notification_url,
            official_website_url=job.official_website_url,
            apply_online_url=job.apply_online_url,
            additional_links=additional_links,
            seo_title=tr.seo_title if tr else None,
            seo_description=tr.seo_description if tr else None,
        )

    async def list_published(self, params: JobListParams) -> tuple[list[JobListingItem], int]:
        stmt = select(Job).where(
            Job.publication_status == "PUBLISHED",
            Job.deleted_at.is_(None),
        )
        if params.category:
            stmt = stmt.where(Job.category_code == params.category)
        if params.status:
            stmt = stmt.where(Job.job_status == params.status)
        if params.employment_type:
            stmt = stmt.where(Job.employment_type == params.employment_type)
        if params.qualification:
            stmt = stmt.where(Job.qualification.ilike(f"%{params.qualification}%"))
        if params.state:
            stmt = stmt.where(Job.state.ilike(f"%{params.state}%"))
        if params.search:
            term = f"%{params.search}%"
            stmt = stmt.where(
                Job.translations.any(JobTranslation.title.ilike(term)) | Job.slug.ilike(term)
            )

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = int((await self._session.execute(count_stmt)).scalar_one())

        sort_map = {
            "last_updated": Job.updated_at,
            "application_end_date": Job.application_end_date,
            "application_start_date": Job.application_start_date,
            "title": Job.slug,
        }
        sort_col = sort_map.get(params.sort_by, Job.updated_at)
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
        return [self._to_listing_item(r, params.language) for r in rows], total

    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> JobDetail | None:
        stmt = select(Job).where(
            Job.slug == slug,
            Job.publication_status == "PUBLISHED",
            Job.deleted_at.is_(None),
        )
        job = (await self._session.execute(stmt)).scalar_one_or_none()
        if job is None:
            return None
        return self._to_detail(job, language)

    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[JobListingItem]:
        stmt = (
            select(Job)
            .where(Job.publication_status == "PUBLISHED", Job.deleted_at.is_(None))
            .order_by(desc(Job.published_at), desc(Job.updated_at))
            .limit(limit)
        )
        rows = (await self._session.execute(stmt)).scalars().unique().all()
        return [self._to_listing_item(r, language) for r in rows]
