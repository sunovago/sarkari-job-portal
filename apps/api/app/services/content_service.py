import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.models.content import (
    ContentEntry,
    ContentRelation,
    ContentRevision,
    ContentSection,
    ContentSectionPreset,
    ContentSlugHistory,
    ContentTemplate,
    ContentTranslation,
    ContentType,
)
from app.schemas.common import ApiResponse, PaginationMeta
from app.schemas.content import (
    ContentCreateRequest,
    ContentDashboardStats,
    ContentEntryAdminDetail,
    ContentEntryAdminListItem,
    ContentEntryPublicDetail,
    ContentEntryPublicListItem,
    ContentPublicListParams,
    ContentRelatedPublicItem,
    ContentRevisionOut,
    ContentSectionInput,
    ContentSectionOut,
    ContentSectionPresetInput,
    ContentSectionPresetOut,
    ContentSectionPublicOut,
    ContentSlugResolveResponse,
    ContentTemplateInput,
    ContentTemplateOut,
    ContentTranslationInput,
    ContentTranslationOut,
    ContentTypeOut,
    ContentUpdateRequest,
    ContentWorkflowRequest,
)
from app.services.audit_service import record_audit_log
from app.services.content_seed import ensure_default_content_metadata
from app.services.workflow import validate_workflow_transition


def _compute_completeness(tr: ContentTranslationInput) -> int:
    score = 0
    if tr.title.strip():
        score += 35
    if tr.short_description and tr.short_description.strip():
        score += 20
    if tr.summary and tr.summary.strip():
        score += 20
    if tr.seo_title and tr.seo_title.strip():
        score += 15
    if tr.seo_description and tr.seo_description.strip():
        score += 10
    return min(100, score)


def _pick_translation(
    translations: list[ContentTranslation],
    language: str,
) -> tuple[ContentTranslation | None, bool]:
    by_lang = {t.language: t for t in translations}
    preferred = by_lang.get(language)
    if preferred and preferred.is_published:
        return preferred, False
    fallback_lang = "en" if language == "hi" else "hi"
    fallback = by_lang.get(fallback_lang)
    if fallback and fallback.is_published:
        return fallback, True
    if preferred:
        return preferred, False
    if translations:
        return translations[0], True
    return None, False


def _serialize_snapshot(entry: ContentEntry) -> dict[str, Any]:
    return {
        "slug": entry.slug,
        "publication_status": entry.publication_status,
        "category_code": entry.category_code,
        "application_status": entry.application_status,
        "advertisement_number": entry.advertisement_number,
        "post_name": entry.post_name,
        "total_vacancies": entry.total_vacancies,
        "qualification_category": entry.qualification_category,
        "employment_type": entry.employment_type,
        "job_location": entry.job_location,
        "notification_date": entry.notification_date.isoformat()
        if entry.notification_date
        else None,
        "application_start_date": (
            entry.application_start_date.isoformat() if entry.application_start_date else None
        ),
        "application_end_date": (
            entry.application_end_date.isoformat() if entry.application_end_date else None
        ),
        "exam_date": entry.exam_date.isoformat() if entry.exam_date else None,
        "result_date": entry.result_date.isoformat() if entry.result_date else None,
        "official_source_url": entry.official_source_url,
        "notification_number": entry.notification_number,
        "verification_notes": entry.verification_notes,
        "structured_data": entry.structured_data,
        "translations": [
            {
                "language": t.language,
                "title": t.title,
                "short_description": t.short_description,
                "summary": t.summary,
                "localized_slug": t.localized_slug,
                "seo_title": t.seo_title,
                "seo_description": t.seo_description,
                "is_verified": t.is_verified,
                "is_published": t.is_published,
            }
            for t in entry.translations
        ],
        "sections": [
            {
                "section_key": s.section_key,
                "section_type": s.section_type,
                "title_hi": s.title_hi,
                "title_en": s.title_en,
                "is_enabled": s.is_enabled,
                "sort_order": s.sort_order,
                "payload_hi": s.payload_hi,
                "payload_en": s.payload_en,
            }
            for s in sorted(entry.sections, key=lambda x: x.sort_order)
        ],
    }


def _to_admin_list_item(entry: ContentEntry) -> ContentEntryAdminListItem:
    by_lang = {t.language: t for t in entry.translations}
    return ContentEntryAdminListItem(
        id=str(entry.id),
        slug=entry.slug,
        content_type_code=entry.content_type.code,
        publication_status=entry.publication_status,
        version=entry.version,
        category_code=entry.category_code,
        application_status=entry.application_status,
        total_vacancies=entry.total_vacancies,
        published_at=entry.published_at,
        scheduled_publish_at=entry.scheduled_publish_at,
        updated_at=entry.updated_at,
        deleted_at=entry.deleted_at,
        title_hi=by_lang["hi"].title if "hi" in by_lang else None,
        title_en=by_lang["en"].title if "en" in by_lang else None,
    )


def _to_admin_detail(entry: ContentEntry) -> ContentEntryAdminDetail:
    base = _to_admin_list_item(entry)
    return ContentEntryAdminDetail(
        **base.model_dump(),
        template_id=str(entry.template_id) if entry.template_id else None,
        organization_id=str(entry.organization_id) if entry.organization_id else None,
        department_id=str(entry.department_id) if entry.department_id else None,
        recruitment_board_id=(
            str(entry.recruitment_board_id) if entry.recruitment_board_id else None
        ),
        category_id=str(entry.category_id) if entry.category_id else None,
        advertisement_number=entry.advertisement_number,
        post_name=entry.post_name,
        qualification_category=entry.qualification_category,
        employment_type=entry.employment_type,
        job_location=entry.job_location,
        notification_date=entry.notification_date,
        application_start_date=entry.application_start_date,
        application_end_date=entry.application_end_date,
        exam_date=entry.exam_date,
        result_date=entry.result_date,
        official_source_url=entry.official_source_url,
        notification_number=entry.notification_number,
        last_verified_at=entry.last_verified_at,
        verification_notes=entry.verification_notes,
        correction_history=list(entry.correction_history or []),
        structured_data=dict(entry.structured_data or {}),
        review_note=entry.review_note,
        approved_at=entry.approved_at,
        translations=[
            ContentTranslationOut(
                id=str(t.id),
                language=t.language,  # type: ignore[arg-type]
                title=t.title,
                short_description=t.short_description,
                summary=t.summary,
                localized_slug=t.localized_slug,
                seo_title=t.seo_title,
                seo_description=t.seo_description,
                is_verified=t.is_verified,
                is_published=t.is_published,
                completeness_score=t.completeness_score,
            )
            for t in entry.translations
        ],
        sections=[
            ContentSectionOut(
                id=str(s.id),
                section_key=s.section_key,
                section_type=s.section_type,
                title_hi=s.title_hi,
                title_en=s.title_en,
                is_enabled=s.is_enabled,
                sort_order=s.sort_order,
                payload_hi=dict(s.payload_hi or {}),
                payload_en=dict(s.payload_en or {}),
            )
            for s in sorted(entry.sections, key=lambda x: x.sort_order)
        ],
    )


def _to_public_list_item(entry: ContentEntry, language: str) -> ContentEntryPublicListItem:
    tr, _ = _pick_translation(entry.translations, language)
    return ContentEntryPublicListItem(
        id=str(entry.id),
        slug=entry.slug,
        content_type_code=entry.content_type.code,
        route_prefix=entry.content_type.route_prefix,
        title=tr.title if tr else entry.slug,
        short_description=tr.short_description if tr else None,
        category_code=entry.category_code,
        department=entry.department.name if entry.department else None,
        organization=entry.organization.name if entry.organization else None,
        recruitment_board=entry.recruitment_board.name if entry.recruitment_board else None,
        application_status=entry.application_status,
        advertisement_number=entry.advertisement_number,
        post_name=entry.post_name,
        total_vacancies=entry.total_vacancies,
        qualification_category=entry.qualification_category,
        employment_type=entry.employment_type,
        job_location=entry.job_location,
        application_start_date=entry.application_start_date,
        application_end_date=entry.application_end_date,
        exam_date=entry.exam_date,
        result_date=entry.result_date,
        published_at=entry.published_at,
        updated_at=entry.updated_at,
        language=(tr.language if tr else language),  # type: ignore[arg-type]
    )


class ContentEngineService:
    """Domain service for the P13 Universal Dynamic Details Engine."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def list_content_types(self) -> list[ContentTypeOut]:
        await ensure_default_content_metadata(self.db)
        rows = (
            (
                await self.db.execute(
                    select(ContentType)
                    .where(ContentType.is_active.is_(True))
                    .order_by(ContentType.display_order)
                )
            )
            .scalars()
            .all()
        )
        return [
            ContentTypeOut(
                id=str(ct.id),
                code=ct.code,
                slug=ct.slug,
                name_hi=ct.name_hi,
                name_en=ct.name_en,
                description_hi=ct.description_hi,
                description_en=ct.description_en,
                route_prefix=ct.route_prefix,
                is_active=ct.is_active,
                display_order=ct.display_order,
            )
            for ct in rows
        ]

    async def list_public_content(
        self, params: ContentPublicListParams
    ) -> ApiResponse[list[ContentEntryPublicListItem]]:
        await ensure_default_content_metadata(self.db)
        stmt = (
            select(ContentEntry)
            .join(ContentType)
            .where(
                ContentEntry.publication_status == "PUBLISHED",
                ContentEntry.deleted_at.is_(None),
            )
        )
        if params.content_type:
            stmt = stmt.where(ContentType.code == params.content_type)
        if params.category_code:
            stmt = stmt.where(ContentEntry.category_code == params.category_code.upper())
        if params.qualification:
            stmt = stmt.where(
                ContentEntry.qualification_category.ilike(f"%{params.qualification.strip()}%")
            )
        if params.location:
            stmt = stmt.where(ContentEntry.job_location.ilike(f"%{params.location.strip()}%"))
        if params.application_status:
            stmt = stmt.where(ContentEntry.application_status == params.application_status)
        if params.search and params.search.strip():
            term = f"%{params.search.strip()}%"
            stmt = stmt.where(
                or_(
                    ContentEntry.slug.ilike(term),
                    ContentEntry.advertisement_number.ilike(term),
                    ContentEntry.post_name.ilike(term),
                    ContentEntry.translations.any(ContentTranslation.title.ilike(term)),
                )
            )

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = int((await self.db.execute(count_stmt)).scalar_one() or 0)

        sort_col = {
            "published_at": ContentEntry.published_at,
            "updated_at": ContentEntry.updated_at,
            "application_end_date": ContentEntry.application_end_date,
        }[params.sort_by]
        order_expr = sort_col.asc() if params.sort_order == "asc" else sort_col.desc()

        rows = (
            (
                await self.db.execute(
                    stmt.order_by(order_expr)
                    .offset((params.page - 1) * params.limit)
                    .limit(params.limit)
                )
            )
            .scalars()
            .unique()
            .all()
        )
        items = [_to_public_list_item(row, params.language) for row in rows]
        meta = PaginationMeta.build(page=params.page, limit=params.limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def _build_public_detail(
        self, entry: ContentEntry, language: str
    ) -> ContentEntryPublicDetail:
        base = _to_public_list_item(entry, language)
        tr, is_fallback = _pick_translation(entry.translations, language)
        avail = [t.language for t in entry.translations if t.is_published]
        enabled_sections = [
            s for s in sorted(entry.sections, key=lambda x: x.sort_order) if s.is_enabled
        ]
        eff_lang = tr.language if tr else language
        sections_out = [
            ContentSectionPublicOut(
                id=str(s.id),
                section_key=s.section_key,
                section_type=s.section_type,
                title=s.title_hi if eff_lang == "hi" else s.title_en,
                sort_order=s.sort_order,
                payload=dict((s.payload_hi if eff_lang == "hi" else s.payload_en) or {}),
            )
            for s in enabled_sections
        ]
        related = await self._load_related_public(entry.id, language)
        return ContentEntryPublicDetail(
            **base.model_dump(),
            summary=tr.summary if tr else None,
            notification_date=entry.notification_date,
            official_source_url=entry.official_source_url,
            notification_number=entry.notification_number,
            last_verified_at=entry.last_verified_at,
            verification_notes=entry.verification_notes,
            correction_history=list(entry.correction_history or []),
            structured_data=dict(entry.structured_data or {}),
            seo_title=tr.seo_title if tr else None,
            seo_description=tr.seo_description if tr else None,
            available_languages=avail,  # type: ignore[arg-type]
            is_fallback_language=is_fallback,
            sections=sections_out,
            related=related,
        )

    async def _load_related_public(
        self, entry_id: uuid.UUID, language: str
    ) -> list[ContentRelatedPublicItem]:
        rels = (
            (
                await self.db.execute(
                    select(ContentRelation)
                    .where(ContentRelation.source_entry_id == entry_id)
                    .order_by(ContentRelation.sort_order)
                )
            )
            .scalars()
            .all()
        )
        if not rels:
            return []
        target_ids = [r.target_entry_id for r in rels]
        targets = {
            e.id: e
            for e in (
                await self.db.execute(
                    select(ContentEntry).where(
                        ContentEntry.id.in_(target_ids),
                        ContentEntry.publication_status == "PUBLISHED",
                        ContentEntry.deleted_at.is_(None),
                    )
                )
            )
            .scalars()
            .unique()
            .all()
        }
        items: list[ContentRelatedPublicItem] = []
        for rel in rels:
            target = targets.get(rel.target_entry_id)
            if not target:
                continue
            tr, _ = _pick_translation(target.translations, language)
            items.append(
                ContentRelatedPublicItem(
                    id=str(target.id),
                    slug=target.slug,
                    content_type_code=target.content_type.code,
                    route_prefix=target.content_type.route_prefix,
                    title=tr.title if tr else target.slug,
                    relation_type=rel.relation_type,
                    published_at=target.published_at,
                )
            )
        return items

    async def resolve_public_content(
        self,
        slug: str,
        *,
        content_type_code: str | None = None,
        language: str = "hi",
    ) -> ContentSlugResolveResponse:
        stmt = (
            select(ContentEntry)
            .join(ContentType)
            .where(
                ContentEntry.slug == slug,
                ContentEntry.publication_status == "PUBLISHED",
                ContentEntry.deleted_at.is_(None),
            )
        )
        if content_type_code:
            stmt = stmt.where(ContentType.code == content_type_code)

        entry = (await self.db.execute(stmt)).scalars().unique().first()
        if entry:
            detail = await self._build_public_detail(entry, language)
            return ContentSlugResolveResponse(resolved=True, content=detail)

        # Check historical slug redirects (only if target is published and non-looping)
        hist = (
            await self.db.execute(
                select(ContentSlugHistory).where(ContentSlugHistory.old_slug == slug)
            )
        ).scalar_one_or_none()
        if hist and hist.new_slug != slug:
            target = (
                (
                    await self.db.execute(
                        select(ContentEntry)
                        .join(ContentType)
                        .where(
                            ContentEntry.id == hist.content_entry_id,
                            ContentEntry.publication_status == "PUBLISHED",
                            ContentEntry.deleted_at.is_(None),
                        )
                    )
                )
                .scalars()
                .unique()
                .first()
            )
            if target and (not content_type_code or target.content_type.code == content_type_code):
                return ContentSlugResolveResponse(resolved=False, redirect_to_slug=target.slug)

        raise AppException(
            message="Content entry not found",
            code="CONTENT_NOT_FOUND",
            status_code=404,
        )

    async def admin_dashboard_stats(self) -> ContentDashboardStats:
        base = select(ContentEntry).where(ContentEntry.deleted_at.is_(None))
        rows = (await self.db.execute(base)).scalars().unique().all()
        recent = sorted(rows, key=lambda r: r.updated_at, reverse=True)[:10]
        return ContentDashboardStats(
            total=len(rows),
            published=sum(1 for r in rows if r.publication_status == "PUBLISHED"),
            draft=sum(1 for r in rows if r.publication_status in {"DRAFT", "CHANGES_REQUESTED"}),
            in_review=sum(1 for r in rows if r.publication_status == "IN_REVIEW"),
            scheduled=sum(1 for r in rows if r.scheduled_publish_at is not None),
            archived=sum(1 for r in rows if r.publication_status == "ARCHIVED"),
            recently_updated=[_to_admin_list_item(r) for r in recent],
        )

    async def admin_list_content(
        self,
        *,
        content_type_code: str | None = None,
        publication_status: str | None = None,
        include_deleted: bool = False,
        search: str | None = None,
    ) -> list[ContentEntryAdminListItem]:
        stmt = select(ContentEntry).join(ContentType)
        if not include_deleted:
            stmt = stmt.where(ContentEntry.deleted_at.is_(None))
        if content_type_code:
            stmt = stmt.where(ContentType.code == content_type_code)
        if publication_status:
            stmt = stmt.where(ContentEntry.publication_status == publication_status)
        if search and search.strip():
            term = f"%{search.strip()}%"
            stmt = stmt.where(
                or_(
                    ContentEntry.slug.ilike(term),
                    ContentEntry.translations.any(ContentTranslation.title.ilike(term)),
                )
            )
        rows = (
            (await self.db.execute(stmt.order_by(ContentEntry.updated_at.desc())))
            .scalars()
            .unique()
            .all()
        )
        return [_to_admin_list_item(r) for r in rows]

    async def _get_entry_or_404(self, entry_id: str) -> ContentEntry:
        try:
            uid = uuid.UUID(entry_id)
        except ValueError as exc:
            raise AppException("Invalid content ID", code="INVALID_ID", status_code=400) from exc
        entry = (
            (await self.db.execute(select(ContentEntry).where(ContentEntry.id == uid)))
            .scalars()
            .unique()
            .first()
        )
        if not entry:
            raise AppException("Content entry not found", code="CONTENT_NOT_FOUND", status_code=404)
        return entry

    async def admin_get_content(self, entry_id: str) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)
        return _to_admin_detail(entry)

    async def _ensure_slug_available(
        self, slug: str, *, exclude_entry_id: uuid.UUID | None = None
    ) -> None:
        existing = (
            await self.db.execute(select(ContentEntry).where(ContentEntry.slug == slug))
        ).scalar_one_or_none()
        if existing and existing.id != exclude_entry_id:
            raise AppException(
                message=f"Slug '{slug}' is already in use.",
                code="SLUG_CONFLICT",
                status_code=409,
            )

    async def _create_revision(
        self,
        entry: ContentEntry,
        *,
        actor_user_id: uuid.UUID | None,
        change_summary: str | None,
    ) -> None:
        max_rev = (
            await self.db.execute(
                select(func.max(ContentRevision.revision_number)).where(
                    ContentRevision.content_entry_id == entry.id
                )
            )
        ).scalar_one_or_none()
        next_num = int(max_rev or 0) + 1
        self.db.add(
            ContentRevision(
                content_entry_id=entry.id,
                revision_number=next_num,
                version_at_revision=entry.version,
                publication_status=entry.publication_status,
                change_summary=change_summary,
                snapshot=_serialize_snapshot(entry),
                created_by_user_id=actor_user_id,
            )
        )

    def _parse_uuid(self, val: str | None) -> uuid.UUID | None:
        if not val:
            return None
        try:
            return uuid.UUID(val)
        except ValueError as exc:
            raise AppException(
                "Invalid UUID reference", code="INVALID_ID", status_code=400
            ) from exc

    async def admin_create_content(
        self,
        payload: ContentCreateRequest,
        *,
        actor_user_id: uuid.UUID | None,
        actor_email: str | None = None,
    ) -> ContentEntryAdminDetail:
        types = await ensure_default_content_metadata(self.db)
        ct = types.get(payload.content_type_code)
        if not ct:
            raise AppException("Unknown content type", code="INVALID_CONTENT_TYPE", status_code=400)

        await self._ensure_slug_available(payload.slug)

        template_id: uuid.UUID | None = None
        sections_to_create = list(payload.sections)
        if payload.template_code:
            tpl = (
                await self.db.execute(
                    select(ContentTemplate).where(ContentTemplate.code == payload.template_code)
                )
            ).scalar_one_or_none()
            if tpl:
                template_id = tpl.id
                if not sections_to_create:
                    for idx, s in enumerate(tpl.default_sections):
                        sections_to_create.append(
                            ContentSectionInput(
                                section_key=str(s.get("section_key", f"section_{idx}")),
                                section_type=s.get("section_type", "rich_text"),  # type: ignore[arg-type]
                                title_hi=str(s.get("title_hi", "अनुभाग")),
                                title_en=str(s.get("title_en", "Section")),
                                is_enabled=bool(s.get("is_enabled", True)),
                                sort_order=idx,
                                payload_hi=dict(s.get("payload_hi") or {}),  # type: ignore[arg-type]
                                payload_en=dict(s.get("payload_en") or {}),  # type: ignore[arg-type]
                            )
                        )

        entry = ContentEntry(
            content_type_id=ct.id,
            template_id=template_id,
            slug=payload.slug,
            publication_status="DRAFT",
            version=1,
            organization_id=self._parse_uuid(payload.organization_id),
            department_id=self._parse_uuid(payload.department_id),
            recruitment_board_id=self._parse_uuid(payload.recruitment_board_id),
            category_id=self._parse_uuid(payload.category_id),
            category_code=payload.category_code.upper(),
            application_status=payload.application_status,
            advertisement_number=payload.advertisement_number,
            post_name=payload.post_name,
            total_vacancies=payload.total_vacancies,
            qualification_category=payload.qualification_category,
            employment_type=payload.employment_type,
            job_location=payload.job_location,
            notification_date=payload.notification_date,
            application_start_date=payload.application_start_date,
            application_end_date=payload.application_end_date,
            exam_date=payload.exam_date,
            result_date=payload.result_date,
            official_source_url=payload.official_source_url,
            notification_number=payload.notification_number,
            verification_notes=payload.verification_notes,
            scheduled_publish_at=payload.scheduled_publish_at,
            structured_data=dict(payload.structured_data),
            created_by_user_id=actor_user_id,
            updated_by_user_id=actor_user_id,
        )
        self.db.add(entry)
        await self.db.flush()

        for tr in payload.translations:
            self.db.add(
                ContentTranslation(
                    content_entry_id=entry.id,
                    language=tr.language,
                    title=tr.title,
                    short_description=tr.short_description,
                    summary=tr.summary,
                    localized_slug=tr.localized_slug,
                    seo_title=tr.seo_title,
                    seo_description=tr.seo_description,
                    is_verified=tr.is_verified,
                    is_published=tr.is_published,
                    completeness_score=_compute_completeness(tr),
                )
            )

        for idx, sec in enumerate(sections_to_create):
            self.db.add(
                ContentSection(
                    content_entry_id=entry.id,
                    section_key=sec.section_key,
                    section_type=sec.section_type,
                    title_hi=sec.title_hi,
                    title_en=sec.title_en,
                    is_enabled=sec.is_enabled,
                    sort_order=sec.sort_order if sec.sort_order is not None else idx,
                    payload_hi=sec.payload_hi,
                    payload_en=sec.payload_en,
                )
            )

        for rel in payload.relations:
            target_uid = self._parse_uuid(rel.target_entry_id)
            if target_uid and target_uid != entry.id:
                self.db.add(
                    ContentRelation(
                        source_entry_id=entry.id,
                        target_entry_id=target_uid,
                        relation_type=rel.relation_type,
                        sort_order=rel.sort_order,
                    )
                )

        await self.db.flush()
        await self.db.refresh(entry)
        await self._create_revision(
            entry,
            actor_user_id=actor_user_id,
            change_summary=payload.change_summary or "Initial creation",
        )
        await record_audit_log(
            self.db,
            actor_user_id=actor_user_id,
            actor_email=actor_email,
            action="content.create",
            entity_type="content_entry",
            entity_id=str(entry.id),
            summary=f"Created {ct.code} entry '{entry.slug}'",
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_update_content(
        self,
        entry_id: str,
        payload: ContentUpdateRequest,
        *,
        actor_user_id: uuid.UUID | None,
        actor_email: str | None = None,
    ) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)

        if payload.expected_version is not None and entry.version != payload.expected_version:
            raise AppException(
                message=(
                    f"Version conflict: expected {payload.expected_version}, "
                    f"current is {entry.version}."
                ),
                code="VERSION_CONFLICT",
                status_code=409,
            )

        if payload.slug and payload.slug != entry.slug:
            await self._ensure_slug_available(payload.slug, exclude_entry_id=entry.id)
            old_slug = entry.slug
            existing_hist = (
                await self.db.execute(
                    select(ContentSlugHistory).where(ContentSlugHistory.old_slug == old_slug)
                )
            ).scalar_one_or_none()
            if existing_hist:
                existing_hist.new_slug = payload.slug
            else:
                self.db.add(
                    ContentSlugHistory(
                        content_entry_id=entry.id,
                        old_slug=old_slug,
                        new_slug=payload.slug,
                    )
                )
            # Remove any stale redirect pointing from the new slug to avoid loops
            stale = (
                await self.db.execute(
                    select(ContentSlugHistory).where(ContentSlugHistory.old_slug == payload.slug)
                )
            ).scalar_one_or_none()
            if stale:
                await self.db.delete(stale)
            entry.slug = payload.slug

        simple_fields = (
            "application_status",
            "advertisement_number",
            "post_name",
            "total_vacancies",
            "qualification_category",
            "employment_type",
            "job_location",
            "notification_date",
            "application_start_date",
            "application_end_date",
            "exam_date",
            "result_date",
            "official_source_url",
            "notification_number",
            "verification_notes",
            "scheduled_publish_at",
        )
        for field in simple_fields:
            val = getattr(payload, field)
            if val is not None:
                setattr(entry, field, val)

        if payload.category_code is not None:
            entry.category_code = payload.category_code.upper()
        if payload.organization_id is not None:
            entry.organization_id = self._parse_uuid(payload.organization_id)
        if payload.department_id is not None:
            entry.department_id = self._parse_uuid(payload.department_id)
        if payload.recruitment_board_id is not None:
            entry.recruitment_board_id = self._parse_uuid(payload.recruitment_board_id)
        if payload.category_id is not None:
            entry.category_id = self._parse_uuid(payload.category_id)
        if payload.structured_data is not None:
            entry.structured_data = dict(payload.structured_data)
        if payload.mark_verified:
            entry.last_verified_at = datetime.now(UTC)
            entry.verified_by_user_id = actor_user_id

        if payload.translations is not None:
            existing_tr = {t.language: t for t in entry.translations}
            for tr_in in payload.translations:
                cur = existing_tr.get(tr_in.language)
                if cur:
                    cur.title = tr_in.title
                    cur.short_description = tr_in.short_description
                    cur.summary = tr_in.summary
                    cur.localized_slug = tr_in.localized_slug
                    cur.seo_title = tr_in.seo_title
                    cur.seo_description = tr_in.seo_description
                    cur.is_verified = tr_in.is_verified
                    cur.is_published = tr_in.is_published
                    cur.completeness_score = _compute_completeness(tr_in)
                else:
                    entry.translations.append(
                        ContentTranslation(
                            content_entry_id=entry.id,
                            language=tr_in.language,
                            title=tr_in.title,
                            short_description=tr_in.short_description,
                            summary=tr_in.summary,
                            localized_slug=tr_in.localized_slug,
                            seo_title=tr_in.seo_title,
                            seo_description=tr_in.seo_description,
                            is_verified=tr_in.is_verified,
                            is_published=tr_in.is_published,
                            completeness_score=_compute_completeness(tr_in),
                        )
                    )

        if payload.sections is not None:
            entry.sections.clear()
            await self.db.flush()
            for idx, sec in enumerate(payload.sections):
                entry.sections.append(
                    ContentSection(
                        content_entry_id=entry.id,
                        section_key=sec.section_key,
                        section_type=sec.section_type,
                        title_hi=sec.title_hi,
                        title_en=sec.title_en,
                        is_enabled=sec.is_enabled,
                        sort_order=idx,
                        payload_hi=sec.payload_hi,
                        payload_en=sec.payload_en,
                    )
                )

        if payload.relations is not None:
            old_rels = (
                (
                    await self.db.execute(
                        select(ContentRelation).where(ContentRelation.source_entry_id == entry.id)
                    )
                )
                .scalars()
                .all()
            )
            for r in old_rels:
                await self.db.delete(r)
            for rel in payload.relations:
                target_uid = self._parse_uuid(rel.target_entry_id)
                if target_uid and target_uid != entry.id:
                    self.db.add(
                        ContentRelation(
                            source_entry_id=entry.id,
                            target_entry_id=target_uid,
                            relation_type=rel.relation_type,
                            sort_order=rel.sort_order,
                        )
                    )

        entry.version += 1
        entry.updated_by_user_id = actor_user_id
        await self.db.flush()
        await self._create_revision(
            entry,
            actor_user_id=actor_user_id,
            change_summary=payload.change_summary or f"Updated to version {entry.version}",
        )
        await record_audit_log(
            self.db,
            actor_user_id=actor_user_id,
            actor_email=actor_email,
            action="content.update",
            entity_type="content_entry",
            entity_id=str(entry.id),
            summary=payload.change_summary or f"Updated '{entry.slug}' (v{entry.version})",
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_transition_workflow(
        self,
        entry_id: str,
        action: str,
        payload: ContentWorkflowRequest,
        *,
        actor_user_id: uuid.UUID | None,
        actor_email: str | None = None,
    ) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)
        target_status = validate_workflow_transition(entry.publication_status, action)
        entry.publication_status = target_status
        entry.review_note = payload.note

        now = datetime.now(UTC)
        if action in {"approve", "request_changes"}:
            entry.reviewed_by_user_id = actor_user_id
        if action == "approve":
            entry.approved_by_user_id = actor_user_id
            entry.approved_at = now
        if action == "publish":
            if payload.scheduled_publish_at and payload.scheduled_publish_at > now:
                entry.scheduled_publish_at = payload.scheduled_publish_at
                entry.publication_status = "APPROVED"
            else:
                entry.published_at = entry.published_at or now
                entry.scheduled_publish_at = None
        if action == "unpublish":
            entry.scheduled_publish_at = None

        entry.version += 1
        entry.updated_by_user_id = actor_user_id
        await self.db.flush()
        await self._create_revision(
            entry,
            actor_user_id=actor_user_id,
            change_summary=payload.note or f"Workflow action: {action}",
        )
        await record_audit_log(
            self.db,
            actor_user_id=actor_user_id,
            actor_email=actor_email,
            action=f"content.{action}",
            entity_type="content_entry",
            entity_id=str(entry.id),
            summary=f"Transitioned '{entry.slug}' to {entry.publication_status}",
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_duplicate_content(
        self,
        entry_id: str,
        *,
        actor_user_id: uuid.UUID | None,
        actor_email: str | None = None,
    ) -> ContentEntryAdminDetail:
        src = await self._get_entry_or_404(entry_id)
        candidate_slug = f"{src.slug[:140]}-copy-{str(uuid.uuid4())[:6]}"
        req = ContentCreateRequest(
            content_type_code=src.content_type.code,  # type: ignore[arg-type]
            slug=candidate_slug,
            category_code=src.category_code,
            organization_id=str(src.organization_id) if src.organization_id else None,
            department_id=str(src.department_id) if src.department_id else None,
            recruitment_board_id=(
                str(src.recruitment_board_id) if src.recruitment_board_id else None
            ),
            category_id=str(src.category_id) if src.category_id else None,
            application_status=src.application_status,  # type: ignore[arg-type]
            advertisement_number=src.advertisement_number,
            post_name=src.post_name,
            total_vacancies=src.total_vacancies,
            qualification_category=src.qualification_category,
            employment_type=src.employment_type,
            job_location=src.job_location,
            official_source_url=src.official_source_url,
            notification_number=src.notification_number,
            structured_data=dict(src.structured_data or {}),
            translations=[
                ContentTranslationInput(
                    language=t.language,  # type: ignore[arg-type]
                    title=f"{t.title} (Copy)",
                    short_description=t.short_description,
                    summary=t.summary,
                    seo_title=t.seo_title,
                    seo_description=t.seo_description,
                    is_verified=False,
                    is_published=t.is_published,
                )
                for t in src.translations
            ],
            sections=[
                ContentSectionInput(
                    section_key=s.section_key,
                    section_type=s.section_type,  # type: ignore[arg-type]
                    title_hi=s.title_hi,
                    title_en=s.title_en,
                    is_enabled=s.is_enabled,
                    sort_order=s.sort_order,
                    payload_hi=dict(s.payload_hi or {}),
                    payload_en=dict(s.payload_en or {}),
                )
                for s in sorted(src.sections, key=lambda x: x.sort_order)
            ],
            change_summary=f"Duplicated from {src.slug}",
        )
        return await self.admin_create_content(
            req, actor_user_id=actor_user_id, actor_email=actor_email
        )

    async def admin_add_section(
        self,
        entry_id: str,
        section: ContentSectionInput,
        *,
        actor_user_id: uuid.UUID | None,
    ) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)
        next_order = len(entry.sections)
        entry.sections.append(
            ContentSection(
                content_entry_id=entry.id,
                section_key=section.section_key,
                section_type=section.section_type,
                title_hi=section.title_hi,
                title_en=section.title_en,
                is_enabled=section.is_enabled,
                sort_order=next_order,
                payload_hi=section.payload_hi,
                payload_en=section.payload_en,
            )
        )
        entry.version += 1
        entry.updated_by_user_id = actor_user_id
        await self.db.flush()
        await self._create_revision(
            entry,
            actor_user_id=actor_user_id,
            change_summary=f"Added section {section.section_key}",
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_reorder_sections(
        self,
        entry_id: str,
        section_ids: list[str],
        *,
        actor_user_id: uuid.UUID | None,
    ) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)
        by_id = {str(s.id): s for s in entry.sections}
        for idx, sid in enumerate(section_ids):
            if sid in by_id:
                by_id[sid].sort_order = idx
        entry.version += 1
        entry.updated_by_user_id = actor_user_id
        await self.db.flush()
        await self._create_revision(
            entry, actor_user_id=actor_user_id, change_summary="Reordered sections"
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_list_revisions(self, entry_id: str) -> list[ContentRevisionOut]:
        entry = await self._get_entry_or_404(entry_id)
        rows = (
            (
                await self.db.execute(
                    select(ContentRevision)
                    .where(ContentRevision.content_entry_id == entry.id)
                    .order_by(ContentRevision.revision_number.desc())
                )
            )
            .scalars()
            .all()
        )
        return [
            ContentRevisionOut(
                id=str(r.id),
                revision_number=r.revision_number,
                version_at_revision=r.version_at_revision,
                publication_status=r.publication_status,
                change_summary=r.change_summary,
                snapshot=dict(r.snapshot or {}),
                created_by_user_id=str(r.created_by_user_id) if r.created_by_user_id else None,
                created_at=r.created_at,
            )
            for r in rows
        ]

    async def admin_restore_revision(
        self,
        entry_id: str,
        revision_number: int,
        *,
        change_summary: str | None,
        actor_user_id: uuid.UUID | None,
        actor_email: str | None = None,
    ) -> ContentEntryAdminDetail:
        entry = await self._get_entry_or_404(entry_id)
        rev = (
            await self.db.execute(
                select(ContentRevision).where(
                    ContentRevision.content_entry_id == entry.id,
                    ContentRevision.revision_number == revision_number,
                )
            )
        ).scalar_one_or_none()
        if not rev:
            raise AppException("Revision not found", code="REVISION_NOT_FOUND", status_code=404)

        snap = dict(rev.snapshot or {})
        entry.category_code = str(snap.get("category_code", entry.category_code))
        entry.application_status = snap.get("application_status")
        entry.advertisement_number = snap.get("advertisement_number")
        entry.post_name = snap.get("post_name")
        entry.total_vacancies = snap.get("total_vacancies")
        entry.qualification_category = snap.get("qualification_category")
        entry.employment_type = snap.get("employment_type")
        entry.job_location = snap.get("job_location")
        entry.official_source_url = snap.get("official_source_url")
        entry.notification_number = snap.get("notification_number")
        entry.verification_notes = snap.get("verification_notes")
        entry.structured_data = dict(snap.get("structured_data") or {})

        entry.translations.clear()
        entry.sections.clear()
        await self.db.flush()

        for t_data in snap.get("translations") or []:
            tr_in = ContentTranslationInput(**t_data)
            entry.translations.append(
                ContentTranslation(
                    content_entry_id=entry.id,
                    language=tr_in.language,
                    title=tr_in.title,
                    short_description=tr_in.short_description,
                    summary=tr_in.summary,
                    localized_slug=tr_in.localized_slug,
                    seo_title=tr_in.seo_title,
                    seo_description=tr_in.seo_description,
                    is_verified=tr_in.is_verified,
                    is_published=tr_in.is_published,
                    completeness_score=_compute_completeness(tr_in),
                )
            )
        for idx, s_data in enumerate(snap.get("sections") or []):
            sec_in = ContentSectionInput(**s_data)
            entry.sections.append(
                ContentSection(
                    content_entry_id=entry.id,
                    section_key=sec_in.section_key,
                    section_type=sec_in.section_type,
                    title_hi=sec_in.title_hi,
                    title_en=sec_in.title_en,
                    is_enabled=sec_in.is_enabled,
                    sort_order=idx,
                    payload_hi=sec_in.payload_hi,
                    payload_en=sec_in.payload_en,
                )
            )

        entry.version += 1
        entry.updated_by_user_id = actor_user_id
        await self.db.flush()
        await self._create_revision(
            entry,
            actor_user_id=actor_user_id,
            change_summary=change_summary or f"Restored from revision #{revision_number}",
        )
        await record_audit_log(
            self.db,
            actor_user_id=actor_user_id,
            actor_email=actor_email,
            action="content.restore_revision",
            entity_type="content_entry",
            entity_id=str(entry.id),
            summary=f"Restored '{entry.slug}' to revision #{revision_number}",
        )
        await self.db.commit()
        return await self.admin_get_content(str(entry.id))

    async def admin_soft_delete(
        self, entry_id: str, *, actor_user_id: uuid.UUID | None, actor_email: str | None = None
    ) -> None:
        entry = await self._get_entry_or_404(entry_id)
        entry.deleted_at = datetime.now(UTC)
        entry.publication_status = "ARCHIVED"
        await record_audit_log(
            self.db,
            actor_user_id=actor_user_id,
            actor_email=actor_email,
            action="content.delete",
            entity_type="content_entry",
            entity_id=str(entry.id),
            summary=f"Soft-deleted '{entry.slug}'",
        )
        await self.db.commit()

    async def list_templates(self) -> list[ContentTemplateOut]:
        await ensure_default_content_metadata(self.db)
        rows = (
            (await self.db.execute(select(ContentTemplate).order_by(ContentTemplate.name_en)))
            .scalars()
            .all()
        )
        return [
            ContentTemplateOut(
                id=str(t.id),
                code=t.code,
                content_type_code=t.content_type.code,
                name_hi=t.name_hi,
                name_en=t.name_en,
                description_hi=t.description_hi,
                description_en=t.description_en,
                default_sections=list(t.default_sections or []),
                is_system=t.is_system,
                is_active=t.is_active,
            )
            for t in rows
        ]

    async def create_template(self, payload: ContentTemplateInput) -> ContentTemplateOut:
        types = await ensure_default_content_metadata(self.db)
        ct = types.get(payload.content_type_code)
        if not ct:
            raise AppException("Unknown content type", code="INVALID_CONTENT_TYPE", status_code=400)
        tpl = ContentTemplate(
            code=payload.code,
            content_type_id=ct.id,
            name_hi=payload.name_hi,
            name_en=payload.name_en,
            description_hi=payload.description_hi,
            description_en=payload.description_en,
            default_sections=payload.default_sections,
            is_system=False,
            is_active=payload.is_active,
        )
        self.db.add(tpl)
        await self.db.commit()
        await self.db.refresh(tpl)
        return ContentTemplateOut(
            id=str(tpl.id),
            code=tpl.code,
            content_type_code=ct.code,
            name_hi=tpl.name_hi,
            name_en=tpl.name_en,
            description_hi=tpl.description_hi,
            description_en=tpl.description_en,
            default_sections=list(tpl.default_sections or []),
            is_system=tpl.is_system,
            is_active=tpl.is_active,
        )

    async def list_section_presets(self) -> list[ContentSectionPresetOut]:
        await ensure_default_content_metadata(self.db)
        rows = (
            (
                await self.db.execute(
                    select(ContentSectionPreset).order_by(ContentSectionPreset.title_en)
                )
            )
            .scalars()
            .all()
        )
        return [
            ContentSectionPresetOut(
                id=str(p.id),
                code=p.code,
                section_type=p.section_type,
                title_hi=p.title_hi,
                title_en=p.title_en,
                default_payload_hi=dict(p.default_payload_hi or {}),
                default_payload_en=dict(p.default_payload_en or {}),
                is_active=p.is_active,
            )
            for p in rows
        ]

    async def create_section_preset(
        self, payload: ContentSectionPresetInput
    ) -> ContentSectionPresetOut:
        preset = ContentSectionPreset(
            code=payload.code,
            section_type=payload.section_type,
            title_hi=payload.title_hi,
            title_en=payload.title_en,
            default_payload_hi=payload.default_payload_hi,
            default_payload_en=payload.default_payload_en,
            is_active=payload.is_active,
        )
        self.db.add(preset)
        await self.db.commit()
        await self.db.refresh(preset)
        return ContentSectionPresetOut(
            id=str(preset.id),
            code=preset.code,
            section_type=preset.section_type,
            title_hi=preset.title_hi,
            title_en=preset.title_en,
            default_payload_hi=dict(preset.default_payload_hi or {}),
            default_payload_en=dict(preset.default_payload_en or {}),
            is_active=preset.is_active,
        )
