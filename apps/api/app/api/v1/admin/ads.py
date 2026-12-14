from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.ads import AdCampaign, AdCreative, AdPlacement, AdProviderSetting
from app.schemas.ads import (
    AdAnalyticsReport,
    AdCampaignItem,
    AdCampaignUpsert,
    AdCreativeInput,
    AdPlacementItem,
    AdPlacementUpsert,
    AdProviderSettingItem,
    AdProviderSettingUpsert,
)
from app.schemas.common import ApiResponse
from app.services.ad_service import get_ad_analytics, sanitize_ad_html
from app.services.audit_service import record_audit_log

router = APIRouter(prefix="/ads", tags=["Admin Ads"])


def _build_creatives(inputs: list[AdCreativeInput]) -> list[AdCreative]:
    creatives: list[AdCreative] = []
    for c in inputs:
        sanitized_html = sanitize_ad_html(c.html_content) if c.creative_type == "HTML" else None
        creatives.append(
            AdCreative(
                creative_type=c.creative_type,
                title=c.title,
                media_id=c.media_id,
                image_url=c.image_url,
                alt_text=c.alt_text,
                html_content=sanitized_html,
                adsense_slot_id=c.adsense_slot_id,
                width=c.width,
                height=c.height,
                is_active=c.is_active,
            )
        )
    return creatives


# ---- PLACEMENTS ----
@router.get("/placements", response_model=ApiResponse[list[AdPlacementItem]])
async def list_ad_placements(
    _ctx: Annotated[AdminAuthContext, require_permission("ads.read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdPlacementItem]]:
    rows = (
        (await db.execute(select(AdPlacement).order_by(AdPlacement.priority.asc()))).scalars().all()
    )
    return ApiResponse(data=[AdPlacementItem.model_validate(p) for p in rows])


@router.post("/placements", response_model=ApiResponse[AdPlacementItem], status_code=201)
async def create_ad_placement(
    payload: AdPlacementUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.manage_placements")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdPlacementItem]:
    if (
        await db.execute(
            select(AdPlacement).where(AdPlacement.placement_key == payload.placement_key)
        )
    ).scalar_one_or_none():
        raise AppException(
            f"Placement key '{payload.placement_key}' already exists", "CONFLICT", 409
        )
    item = AdPlacement(**payload.model_dump())
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_PLACEMENT_CREATED",
        entity_type="ad_placement",
        entity_id=str(item.id),
        summary=f"Created ad placement '{item.placement_key}' ({item.page_type}/{item.position})",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdPlacementItem.model_validate(item))


@router.put("/placements/{placement_id}", response_model=ApiResponse[AdPlacementItem])
async def update_ad_placement(
    placement_id: UUID,
    payload: AdPlacementUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.manage_placements")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdPlacementItem]:
    item = (
        await db.execute(select(AdPlacement).where(AdPlacement.id == placement_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdPlacement", str(placement_id))
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_PLACEMENT_UPDATED",
        entity_type="ad_placement",
        entity_id=str(item.id),
        summary=f"Updated ad placement '{item.placement_key}' (enabled={item.is_enabled})",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdPlacementItem.model_validate(item))


@router.delete("/placements/{placement_id}", response_model=ApiResponse[dict[str, bool]])
async def delete_ad_placement(
    placement_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.delete")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    item = (
        await db.execute(select(AdPlacement).where(AdPlacement.id == placement_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdPlacement", str(placement_id))
    key = item.placement_key
    await db.delete(item)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_PLACEMENT_DELETED",
        entity_type="ad_placement",
        entity_id=str(placement_id),
        summary=f"Deleted ad placement '{key}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data={"deleted": True})


# ---- CAMPAIGNS ----
@router.get("/campaigns", response_model=ApiResponse[list[AdCampaignItem]])
async def list_ad_campaigns(
    _ctx: Annotated[AdminAuthContext, require_permission("ads.read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdCampaignItem]]:
    rows = (
        (
            await db.execute(
                select(AdCampaign)
                .options(selectinload(AdCampaign.creatives))
                .order_by(AdCampaign.priority.asc(), AdCampaign.created_at.desc())
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdCampaignItem.model_validate(c) for c in rows])


@router.post("/campaigns", response_model=ApiResponse[AdCampaignItem], status_code=201)
async def create_ad_campaign(
    payload: AdCampaignUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.create")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdCampaignItem]:
    if payload.placement_id is not None:
        placement = (
            await db.execute(select(AdPlacement).where(AdPlacement.id == payload.placement_id))
        ).scalar_one_or_none()
        if placement is None:
            raise NotFoundException("AdPlacement", str(payload.placement_id))

    data = payload.model_dump(exclude={"creatives"})
    campaign = AdCampaign(**data, creatives=_build_creatives(payload.creatives))
    db.add(campaign)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_CAMPAIGN_CREATED",
        entity_type="ad_campaign",
        entity_id=str(campaign.id),
        summary=f"Created ad campaign '{campaign.name}' ({campaign.campaign_type})",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(AdCampaign)
            .options(selectinload(AdCampaign.creatives))
            .where(AdCampaign.id == campaign.id)
        )
    ).scalar_one()
    return ApiResponse(data=AdCampaignItem.model_validate(loaded))


@router.get("/campaigns/{campaign_id}", response_model=ApiResponse[AdCampaignItem])
async def get_ad_campaign(
    campaign_id: UUID,
    _ctx: Annotated[AdminAuthContext, require_permission("ads.read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdCampaignItem]:
    item = (
        await db.execute(
            select(AdCampaign)
            .options(selectinload(AdCampaign.creatives))
            .where(AdCampaign.id == campaign_id)
        )
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdCampaign", str(campaign_id))
    return ApiResponse(data=AdCampaignItem.model_validate(item))


@router.put("/campaigns/{campaign_id}", response_model=ApiResponse[AdCampaignItem])
async def update_ad_campaign(
    campaign_id: UUID,
    payload: AdCampaignUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.update")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdCampaignItem]:
    item = (
        await db.execute(
            select(AdCampaign)
            .options(selectinload(AdCampaign.creatives))
            .where(AdCampaign.id == campaign_id)
        )
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdCampaign", str(campaign_id))

    for k, v in payload.model_dump(exclude={"creatives"}).items():
        setattr(item, k, v)
    item.creatives = _build_creatives(payload.creatives)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_CAMPAIGN_UPDATED",
        entity_type="ad_campaign",
        entity_id=str(item.id),
        summary=f"Updated ad campaign '{item.name}'",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(AdCampaign)
            .options(selectinload(AdCampaign.creatives))
            .where(AdCampaign.id == campaign_id)
        )
    ).scalar_one()
    return ApiResponse(data=AdCampaignItem.model_validate(loaded))


@router.post("/campaigns/{campaign_id}/toggle", response_model=ApiResponse[AdCampaignItem])
async def toggle_ad_campaign(
    campaign_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.publish")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdCampaignItem]:
    item = (
        await db.execute(
            select(AdCampaign)
            .options(selectinload(AdCampaign.creatives))
            .where(AdCampaign.id == campaign_id)
        )
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdCampaign", str(campaign_id))
    item.is_active = not item.is_active
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_CAMPAIGN_TOGGLED",
        entity_type="ad_campaign",
        entity_id=str(item.id),
        summary=f"Set ad campaign '{item.name}' is_active={item.is_active}",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdCampaignItem.model_validate(item))


@router.delete("/campaigns/{campaign_id}", response_model=ApiResponse[dict[str, bool]])
async def delete_ad_campaign(
    campaign_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.delete")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    item = (
        await db.execute(select(AdCampaign).where(AdCampaign.id == campaign_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("AdCampaign", str(campaign_id))
    name = item.name
    await db.delete(item)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_CAMPAIGN_DELETED",
        entity_type="ad_campaign",
        entity_id=str(campaign_id),
        summary=f"Deleted ad campaign '{name}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data={"deleted": True})


# ---- ANALYTICS ----
@router.get("/analytics", response_model=ApiResponse[AdAnalyticsReport])
async def view_ad_analytics(
    _ctx: Annotated[AdminAuthContext, require_permission("ads.view_analytics")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    start_at: Annotated[datetime | None, Query()] = None,
    end_at: Annotated[datetime | None, Query()] = None,
) -> ApiResponse[AdAnalyticsReport]:
    report = await get_ad_analytics(db, start_at=start_at, end_at=end_at)
    return ApiResponse(data=report)


# ---- PROVIDER & CONSENT SETTINGS ----
@router.get("/settings", response_model=ApiResponse[list[AdProviderSettingItem]])
async def list_ad_provider_settings(
    _ctx: Annotated[AdminAuthContext, require_permission("ads.read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdProviderSettingItem]]:
    rows = (
        (
            await db.execute(
                select(AdProviderSetting).order_by(AdProviderSetting.provider_code.asc())
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdProviderSettingItem.model_validate(s) for s in rows])


@router.put("/settings/{provider_code}", response_model=ApiResponse[AdProviderSettingItem])
async def upsert_ad_provider_setting(
    provider_code: str,
    payload: AdProviderSettingUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("ads.manage_settings")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdProviderSettingItem]:
    item = (
        await db.execute(
            select(AdProviderSetting).where(AdProviderSetting.provider_code == provider_code)
        )
    ).scalar_one_or_none()
    if item is None:
        item = AdProviderSetting(provider_code=provider_code, **payload.model_dump())
        db.add(item)
    else:
        for k, v in payload.model_dump().items():
            setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="AD_PROVIDER_SETTING_UPDATED",
        entity_type="ad_provider_setting",
        entity_id=str(item.id),
        summary=f"Updated ad provider '{provider_code}' (enabled={item.is_enabled})",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdProviderSettingItem.model_validate(item))
