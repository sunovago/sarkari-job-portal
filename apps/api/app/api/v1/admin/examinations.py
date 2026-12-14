from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.examination import (
    AdmitCard,
    AdmitCardTranslation,
    AnswerKey,
    AnswerKeyDocument,
    AnswerKeyTranslation,
    Result,
    ResultCutoff,
    ResultDocument,
    ResultTranslation,
)
from app.schemas.admin import (
    AdminAdmitCardItem,
    AdminAdmitCardUpsert,
    AdminAnswerKeyItem,
    AdminAnswerKeyUpsert,
    AdminResultItem,
    AdminResultUpsert,
    WorkflowTransitionRequest,
)
from app.schemas.common import ApiResponse, PaginationMeta
from app.services.audit_service import record_audit_log
from app.services.workflow import WORKFLOW_ACTION_PERMISSION, validate_workflow_transition

router = APIRouter(tags=["Admin Examinations"])


def _check_perm(ctx: AdminAuthContext, prefix: str, action: str) -> None:
    needed = f"{prefix}:{WORKFLOW_ACTION_PERMISSION[action]}"
    if "SUPER_ADMIN" not in ctx.roles and needed not in ctx.permissions:
        raise AppException(f"Permission '{needed}' is required", "FORBIDDEN", 403)


# ---- RESULTS ----
@router.get("/results", response_model=ApiResponse[list[AdminResultItem]])
async def list_admin_results(
    _ctx: Annotated[AdminAuthContext, require_permission("results:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> ApiResponse[list[AdminResultItem]]:
    total = int((await db.execute(select(func.count(Result.id)))).scalar_one() or 0)
    rows = (
        (
            await db.execute(
                select(Result)
                .order_by(Result.updated_at.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(
        data=[AdminResultItem.model_validate(r) for r in rows],
        meta=PaginationMeta.build(page=page, limit=page_size, total=total),
    )


def _apply_result_children(item: Result, payload: AdminResultUpsert) -> None:
    item.translations.clear()
    for t in payload.translations:
        item.translations.append(
            ResultTranslation(
                language=t.language,
                title=t.title,
                description=t.description,
                instructions=t.instructions,
                seo_title=t.seo_title,
                seo_description=t.seo_description,
            )
        )
    item.documents.clear()
    for d in payload.documents:
        item.documents.append(
            ResultDocument(
                document_type=d.document_type,
                title=d.title,
                storage_key=d.storage_key,
                external_url=d.external_url,
                language=d.language,
            )
        )
    item.cutoffs.clear()
    for c in payload.cutoffs:
        item.cutoffs.append(
            ResultCutoff(
                category_name=c.category_name,
                cutoff_value=c.cutoff_value,
                maximum_marks=c.maximum_marks,
                notes=c.notes,
            )
        )


@router.post("/results", response_model=ApiResponse[AdminResultItem], status_code=201)
async def create_admin_result(
    payload: AdminResultUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("results:create")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminResultItem]:
    if (await db.execute(select(Result).where(Result.slug == payload.slug))).scalar_one_or_none():
        raise AppException(f"Result slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = Result(
        slug=payload.slug,
        job_id=payload.job_id,
        organization_id=payload.organization_id,
        category_code=payload.category_code,
        examination_name=payload.examination_name,
        examination_year=payload.examination_year,
        examination_stage=payload.examination_stage,
        result_type=payload.result_type,
        result_status=payload.result_status,
        examination_date=payload.examination_date,
        result_url=payload.result_url,
        official_website_url=payload.official_website_url,
        publication_status="DRAFT",
    )
    _apply_result_children(item, payload)
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="RESULT_CREATED",
        entity_type="result",
        entity_id=str(item.id),
        summary=f"Created result '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminResultItem.model_validate(item))


@router.get("/results/{result_id}", response_model=ApiResponse[AdminResultItem])
async def get_admin_result(
    result_id: UUID,
    _ctx: Annotated[AdminAuthContext, require_permission("results:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminResultItem]:
    item = (await db.execute(select(Result).where(Result.id == result_id))).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Result", str(result_id))
    return ApiResponse(data=AdminResultItem.model_validate(item))


@router.put("/results/{result_id}", response_model=ApiResponse[AdminResultItem])
async def update_admin_result(
    result_id: UUID,
    payload: AdminResultUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("results:update")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminResultItem]:
    item = (await db.execute(select(Result).where(Result.id == result_id))).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Result", str(result_id))
    for field in (
        "slug",
        "job_id",
        "organization_id",
        "category_code",
        "examination_name",
        "examination_year",
        "examination_stage",
        "result_type",
        "result_status",
        "examination_date",
        "result_url",
        "official_website_url",
    ):
        setattr(item, field, getattr(payload, field))
    _apply_result_children(item, payload)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="RESULT_UPDATED",
        entity_type="result",
        entity_id=str(item.id),
        summary=f"Updated result '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminResultItem.model_validate(item))


@router.post("/results/{result_id}/workflow", response_model=ApiResponse[AdminResultItem])
async def transition_admin_result(
    result_id: UUID,
    payload: WorkflowTransitionRequest,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("results:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminResultItem]:
    _check_perm(ctx, "results", payload.action)
    item = (await db.execute(select(Result).where(Result.id == result_id))).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Result", str(result_id))
    prev = item.publication_status
    nxt = validate_workflow_transition(prev, payload.action)
    item.publication_status = nxt
    if nxt == "PUBLISHED" and item.published_at is None:
        item.published_at = datetime.now(UTC)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action=f"RESULT_WORKFLOW_{payload.action.upper()}",
        entity_type="result",
        entity_id=str(item.id),
        summary=payload.note or f"Result '{item.slug}' {prev} -> {nxt}",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminResultItem.model_validate(item))


# ---- ADMIT CARDS ----
@router.get("/admit-cards", response_model=ApiResponse[list[AdminAdmitCardItem]])
async def list_admin_admit_cards(
    _ctx: Annotated[AdminAuthContext, require_permission("admit_cards:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> ApiResponse[list[AdminAdmitCardItem]]:
    total = int((await db.execute(select(func.count(AdmitCard.id)))).scalar_one() or 0)
    rows = (
        (
            await db.execute(
                select(AdmitCard)
                .order_by(AdmitCard.updated_at.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(
        data=[AdminAdmitCardItem.model_validate(a) for a in rows],
        meta=PaginationMeta.build(page=page, limit=page_size, total=total),
    )


def _apply_admit_card_children(item: AdmitCard, payload: AdminAdmitCardUpsert) -> None:
    item.translations.clear()
    for t in payload.translations:
        item.translations.append(
            AdmitCardTranslation(
                language=t.language,
                title=t.title,
                description=t.description,
                instructions=t.instructions,
                seo_title=t.seo_title,
                seo_description=t.seo_description,
            )
        )


@router.post("/admit-cards", response_model=ApiResponse[AdminAdmitCardItem], status_code=201)
async def create_admin_admit_card(
    payload: AdminAdmitCardUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("admit_cards:create")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAdmitCardItem]:
    if (
        await db.execute(select(AdmitCard).where(AdmitCard.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(f"AdmitCard slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = AdmitCard(
        slug=payload.slug,
        job_id=payload.job_id,
        organization_id=payload.organization_id,
        category_code=payload.category_code,
        examination_name=payload.examination_name,
        examination_year=payload.examination_year,
        examination_stage=payload.examination_stage,
        admit_card_status=payload.admit_card_status,
        examination_date=payload.examination_date,
        release_date=payload.release_date,
        download_url=payload.download_url,
        official_website_url=payload.official_website_url,
        publication_status="DRAFT",
    )
    _apply_admit_card_children(item, payload)
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ADMIT_CARD_CREATED",
        entity_type="admit_card",
        entity_id=str(item.id),
        summary=f"Created admit card '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAdmitCardItem.model_validate(item))


@router.get("/admit-cards/{admit_card_id}", response_model=ApiResponse[AdminAdmitCardItem])
async def get_admin_admit_card(
    admit_card_id: UUID,
    _ctx: Annotated[AdminAuthContext, require_permission("admit_cards:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAdmitCardItem]:
    item = (
        await db.execute(select(AdmitCard).where(AdmitCard.id == admit_card_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdmitCard", str(admit_card_id))
    return ApiResponse(data=AdminAdmitCardItem.model_validate(item))


@router.put("/admit-cards/{admit_card_id}", response_model=ApiResponse[AdminAdmitCardItem])
async def update_admin_admit_card(
    admit_card_id: UUID,
    payload: AdminAdmitCardUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("admit_cards:update")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAdmitCardItem]:
    item = (
        await db.execute(select(AdmitCard).where(AdmitCard.id == admit_card_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdmitCard", str(admit_card_id))
    for field in (
        "slug",
        "job_id",
        "organization_id",
        "category_code",
        "examination_name",
        "examination_year",
        "examination_stage",
        "admit_card_status",
        "examination_date",
        "release_date",
        "download_url",
        "official_website_url",
    ):
        setattr(item, field, getattr(payload, field))
    _apply_admit_card_children(item, payload)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ADMIT_CARD_UPDATED",
        entity_type="admit_card",
        entity_id=str(item.id),
        summary=f"Updated admit card '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAdmitCardItem.model_validate(item))


@router.post(
    "/admit-cards/{admit_card_id}/workflow", response_model=ApiResponse[AdminAdmitCardItem]
)
async def transition_admin_admit_card(
    admit_card_id: UUID,
    payload: WorkflowTransitionRequest,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("admit_cards:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAdmitCardItem]:
    _check_perm(ctx, "admit_cards", payload.action)
    item = (
        await db.execute(select(AdmitCard).where(AdmitCard.id == admit_card_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdmitCard", str(admit_card_id))
    prev = item.publication_status
    nxt = validate_workflow_transition(prev, payload.action)
    item.publication_status = nxt
    if nxt == "PUBLISHED" and item.published_at is None:
        item.published_at = datetime.now(UTC)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action=f"ADMIT_CARD_WORKFLOW_{payload.action.upper()}",
        entity_type="admit_card",
        entity_id=str(item.id),
        summary=payload.note or f"AdmitCard '{item.slug}' {prev} -> {nxt}",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAdmitCardItem.model_validate(item))


# ---- ANSWER KEYS ----
@router.get("/answer-keys", response_model=ApiResponse[list[AdminAnswerKeyItem]])
async def list_admin_answer_keys(
    _ctx: Annotated[AdminAuthContext, require_permission("answer_keys:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> ApiResponse[list[AdminAnswerKeyItem]]:
    total = int((await db.execute(select(func.count(AnswerKey.id)))).scalar_one() or 0)
    rows = (
        (
            await db.execute(
                select(AnswerKey)
                .order_by(AnswerKey.updated_at.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(
        data=[AdminAnswerKeyItem.model_validate(ak) for ak in rows],
        meta=PaginationMeta.build(page=page, limit=page_size, total=total),
    )


def _apply_answer_key_children(item: AnswerKey, payload: AdminAnswerKeyUpsert) -> None:
    item.translations.clear()
    for t in payload.translations:
        item.translations.append(
            AnswerKeyTranslation(
                language=t.language,
                title=t.title,
                description=t.description,
                instructions=t.instructions,
                seo_title=t.seo_title,
                seo_description=t.seo_description,
            )
        )
    item.documents.clear()
    for d in payload.documents:
        item.documents.append(
            AnswerKeyDocument(
                document_type=d.document_type,
                title=d.title,
                storage_key=d.storage_key,
                external_url=d.external_url,
                language=d.language,
            )
        )


@router.post("/answer-keys", response_model=ApiResponse[AdminAnswerKeyItem], status_code=201)
async def create_admin_answer_key(
    payload: AdminAnswerKeyUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("answer_keys:create")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAnswerKeyItem]:
    if (
        await db.execute(select(AnswerKey).where(AnswerKey.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(f"AnswerKey slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = AnswerKey(
        slug=payload.slug,
        job_id=payload.job_id,
        organization_id=payload.organization_id,
        category_code=payload.category_code,
        examination_name=payload.examination_name,
        examination_year=payload.examination_year,
        examination_stage=payload.examination_stage,
        answer_key_status=payload.answer_key_status,
        examination_date=payload.examination_date,
        release_date=payload.release_date,
        objection_deadline=payload.objection_deadline,
        answer_key_url=payload.answer_key_url,
        objection_url=payload.objection_url,
        official_website_url=payload.official_website_url,
        publication_status="DRAFT",
    )
    _apply_answer_key_children(item, payload)
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ANSWER_KEY_CREATED",
        entity_type="answer_key",
        entity_id=str(item.id),
        summary=f"Created answer key '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAnswerKeyItem.model_validate(item))


@router.get("/answer-keys/{answer_key_id}", response_model=ApiResponse[AdminAnswerKeyItem])
async def get_admin_answer_key(
    answer_key_id: UUID,
    _ctx: Annotated[AdminAuthContext, require_permission("answer_keys:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAnswerKeyItem]:
    item = (
        await db.execute(select(AnswerKey).where(AnswerKey.id == answer_key_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AnswerKey", str(answer_key_id))
    return ApiResponse(data=AdminAnswerKeyItem.model_validate(item))


@router.put("/answer-keys/{answer_key_id}", response_model=ApiResponse[AdminAnswerKeyItem])
async def update_admin_answer_key(
    answer_key_id: UUID,
    payload: AdminAnswerKeyUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("answer_keys:update")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAnswerKeyItem]:
    item = (
        await db.execute(select(AnswerKey).where(AnswerKey.id == answer_key_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AnswerKey", str(answer_key_id))
    for field in (
        "slug",
        "job_id",
        "organization_id",
        "category_code",
        "examination_name",
        "examination_year",
        "examination_stage",
        "answer_key_status",
        "examination_date",
        "release_date",
        "objection_deadline",
        "answer_key_url",
        "objection_url",
        "official_website_url",
    ):
        setattr(item, field, getattr(payload, field))
    _apply_answer_key_children(item, payload)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ANSWER_KEY_UPDATED",
        entity_type="answer_key",
        entity_id=str(item.id),
        summary=f"Updated answer key '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAnswerKeyItem.model_validate(item))


@router.post(
    "/answer-keys/{answer_key_id}/workflow", response_model=ApiResponse[AdminAnswerKeyItem]
)
async def transition_admin_answer_key(
    answer_key_id: UUID,
    payload: WorkflowTransitionRequest,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("answer_keys:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminAnswerKeyItem]:
    _check_perm(ctx, "answer_keys", payload.action)
    item = (
        await db.execute(select(AnswerKey).where(AnswerKey.id == answer_key_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AnswerKey", str(answer_key_id))
    prev = item.publication_status
    nxt = validate_workflow_transition(prev, payload.action)
    item.publication_status = nxt
    if nxt == "PUBLISHED" and item.published_at is None:
        item.published_at = datetime.now(UTC)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action=f"ANSWER_KEY_WORKFLOW_{payload.action.upper()}",
        entity_type="answer_key",
        entity_id=str(item.id),
        summary=payload.note or f"AnswerKey '{item.slug}' {prev} -> {nxt}",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminAnswerKeyItem.model_validate(item))
