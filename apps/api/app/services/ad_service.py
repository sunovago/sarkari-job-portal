import hashlib
import random
import re
from datetime import UTC, datetime

from fastapi import Request
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.admin_auth import ensure_utc
from app.models.ads import AdCampaign, AdCreative, AdEvent, AdPlacement, AdProviderSetting
from app.schemas.ads import (
    AdAnalyticsBreakdownItem,
    AdAnalyticsReport,
    PublicAdConfigResponse,
    PublicAdCreativePayload,
    PublicAdEventRequest,
    PublicAdEventResponse,
    PublicAdServeResponse,
)

_SCRIPT_TAG_RE = re.compile(
    r"<\s*(script|iframe|object|embed|form|svg|math|style)[^>]*>.*?<\s*/\s*\1\s*>",
    re.IGNORECASE | re.DOTALL,
)
_SELF_CLOSING_DANGEROUS_RE = re.compile(
    r"<\s*(script|iframe|object|embed|form|svg|math|style|meta|link|base)[^>]*\/?>",
    re.IGNORECASE,
)
_EVENT_ATTR_RE = re.compile(
    r"\s+on[a-z]+\s*=\s*(?:(['\"]).*?\1|[^\s>]+)",
    re.IGNORECASE | re.DOTALL,
)
_STYLE_ATTR_RE = re.compile(
    r"\s+style\s*=\s*(?:(['\"]).*?\1|[^\s>]+)",
    re.IGNORECASE | re.DOTALL,
)
_JS_URI_RE = re.compile(r"(javascript|vbscript|data)\s*:", re.IGNORECASE)


def sanitize_ad_html(raw_html: str | None) -> str | None:
    """Strictly sanitize custom HTML ad snippets to prevent XSS/script injection."""
    if raw_html is None:
        return None
    cleaned = _SCRIPT_TAG_RE.sub("", raw_html)
    cleaned = _SELF_CLOSING_DANGEROUS_RE.sub("", cleaned)
    cleaned = _EVENT_ATTR_RE.sub("", cleaned)
    cleaned = _STYLE_ATTR_RE.sub("", cleaned)
    cleaned = _JS_URI_RE.sub("blocked:", cleaned)
    return cleaned.strip()


def _is_within_window(start_at: datetime | None, end_at: datetime | None, now: datetime) -> bool:
    s = ensure_utc(start_at)
    e = ensure_utc(end_at)
    if s and s > now:
        return False
    if e and e < now:
        return False
    return True


async def get_public_ad_config(db: AsyncSession) -> PublicAdConfigResponse:
    """Return non-secret public ad network and consent configuration."""
    settings = {
        row.provider_code: row
        for row in (await db.execute(select(AdProviderSetting))).scalars().all()
    }
    adsense = settings.get("google_adsense")
    consent = settings.get("consent_policy")
    consent_cfg = (consent.config_json if consent and consent.config_json else {}) or {}

    return PublicAdConfigResponse(
        adsense_enabled=bool(adsense and adsense.is_enabled and adsense.publisher_id),
        adsense_publisher_id=adsense.publisher_id if adsense and adsense.is_enabled else None,
        script_loading_mode=(adsense.script_loading_mode if adsense else "CONSENT_REQUIRED"),
        consent_required=bool(consent_cfg.get("consent_required", True)),
        privacy_policy_url=str(consent_cfg.get("privacy_policy_url", "/hi/privacy-policy")),
        cookie_policy_url=str(consent_cfg.get("cookie_policy_url", "/hi/cookie-policy")),
        disallowed_page_types=list(consent_cfg.get("disallowed_page_types", [])),
    )


async def select_eligible_ad(
    db: AsyncSession,
    *,
    page_type: str,
    position: str,
    device: str,
    placement_key: str | None = None,
) -> PublicAdServeResponse | None:
    """Select an enabled placement and highest-priority eligible campaign."""
    now = datetime.now(UTC)
    stmt = select(AdPlacement).where(AdPlacement.is_enabled.is_(True))
    if placement_key:
        stmt = stmt.where(AdPlacement.placement_key == placement_key)
    else:
        stmt = stmt.where(
            AdPlacement.position == position,
            AdPlacement.page_type.in_([page_type, "ALL"]),
        )

    placements = (await db.execute(stmt.order_by(AdPlacement.priority.asc()))).scalars().all()
    matched_placement: AdPlacement | None = None
    for p in placements:
        if device not in (p.device_targeting or []):
            continue
        if not _is_within_window(p.start_at, p.end_at, now):
            continue
        matched_placement = p
        break

    if matched_placement is None:
        return None

    pub_config = await get_public_ad_config(db)
    campaigns = (
        (
            await db.execute(
                select(AdCampaign)
                .options(selectinload(AdCampaign.creatives))
                .where(
                    AdCampaign.is_active.is_(True),
                    AdCampaign.placement_id == matched_placement.id,
                )
                .order_by(AdCampaign.priority.asc())
            )
        )
        .scalars()
        .all()
    )

    eligible: list[tuple[AdCampaign, AdCreative]] = []
    for c in campaigns:
        if device not in (c.target_devices or []):
            continue
        if not _is_within_window(c.start_at, c.end_at, now):
            continue
        if c.campaign_type == "ADSENSE" and (
            not pub_config.adsense_enabled or page_type in pub_config.disallowed_page_types
        ):
            continue
        active_creatives = [cr for cr in c.creatives if cr.is_active]
        if active_creatives:
            eligible.append((c, active_creatives[0]))

    if not eligible:
        return PublicAdServeResponse(
            placement_id=matched_placement.id,
            placement_key=matched_placement.placement_key,
            position=matched_placement.position,
            ad_format=matched_placement.ad_format,
            is_responsive=matched_placement.is_responsive,
            fallback_behavior=matched_placement.fallback_behavior,
        )

    top_priority = eligible[0][0].priority
    top_tier = [pair for pair in eligible if pair[0].priority == top_priority]
    if len(top_tier) == 1:
        chosen_campaign, chosen_creative = top_tier[0]
    else:
        weights = [max(1, pair[0].weight) for pair in top_tier]
        chosen_campaign, chosen_creative = random.choices(  # noqa: S311
            top_tier, weights=weights, k=1
        )[0]

    return PublicAdServeResponse(
        placement_id=matched_placement.id,
        placement_key=matched_placement.placement_key,
        position=matched_placement.position,
        ad_format=matched_placement.ad_format,
        is_responsive=matched_placement.is_responsive,
        fallback_behavior=matched_placement.fallback_behavior,
        campaign_id=chosen_campaign.id,
        campaign_type=chosen_campaign.campaign_type,
        destination_url=chosen_campaign.destination_url,
        is_sponsored=chosen_campaign.is_sponsored,
        sponsored_label_hi=chosen_campaign.sponsored_label_hi,
        sponsored_label_en=chosen_campaign.sponsored_label_en,
        creative=PublicAdCreativePayload(
            id=chosen_creative.id,
            creative_type=chosen_creative.creative_type,
            title=chosen_creative.title,
            image_url=chosen_creative.image_url,
            alt_text=chosen_creative.alt_text,
            html_content=chosen_creative.html_content,
            adsense_slot_id=chosen_creative.adsense_slot_id or matched_placement.adsense_slot_id,
            width=chosen_creative.width,
            height=chosen_creative.height,
        ),
    )


async def record_ad_event(
    db: AsyncSession,
    *,
    payload: PublicAdEventRequest,
    request: Request,
) -> PublicAdEventResponse:
    """Record a privacy-conscious, deduplicated ad event without storing raw IP."""
    config = await get_public_ad_config(db)
    if config.consent_required and not payload.consent_granted and payload.event_type != "REQUEST":
        return PublicAdEventResponse(
            recorded=False,
            deduplicated=False,
            reason="CONSENT_REQUIRED",
        )

    now = datetime.now(UTC)
    minute_bucket = now.strftime("%Y%m%d%H%M")
    client_ip = request.client.host if request.client else "unknown"
    ip_prefix = ".".join(client_ip.split(".")[:3]) if "." in client_ip else client_ip[:12]
    ua = (request.headers.get("user-agent") or "")[:80]
    raw_key = (
        f"{payload.event_type}:{payload.placement_id}:{payload.campaign_id}:"
        f"{ip_prefix}:{ua}:{minute_bucket}"
    )
    dedupe_hash = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()

    existing = (
        await db.execute(select(AdEvent.id).where(AdEvent.dedupe_hash == dedupe_hash).limit(1))
    ).scalar_one_or_none()
    if existing is not None:
        return PublicAdEventResponse(
            recorded=False,
            deduplicated=True,
            reason="DUPLICATE_WITHIN_WINDOW",
        )

    event = AdEvent(
        event_type=payload.event_type,
        placement_id=payload.placement_id,
        campaign_id=payload.campaign_id,
        device_category=payload.device_category,
        page_type=payload.page_type,
        dedupe_hash=dedupe_hash,
        consent_granted=payload.consent_granted,
    )
    db.add(event)
    await db.commit()
    return PublicAdEventResponse(recorded=True, deduplicated=False)


async def get_ad_analytics(
    db: AsyncSession,
    *,
    start_at: datetime | None = None,
    end_at: datetime | None = None,
) -> AdAnalyticsReport:
    """Aggregate real recorded ad requests, impressions, clicks, and CTR."""
    filters = []
    if start_at:
        filters.append(AdEvent.created_at >= start_at)
    if end_at:
        filters.append(AdEvent.created_at <= end_at)

    totals_stmt = select(
        func.sum(case((AdEvent.event_type == "REQUEST", 1), else_=0)),
        func.sum(case((AdEvent.event_type == "IMPRESSION", 1), else_=0)),
        func.sum(case((AdEvent.event_type == "CLICK", 1), else_=0)),
    ).where(*filters)
    req_cnt, imp_cnt, clk_cnt = (await db.execute(totals_stmt)).one()
    requests = int(req_cnt or 0)
    impressions = int(imp_cnt or 0)
    clicks = int(clk_cnt or 0)
    ctr = round((clicks / impressions) * 100.0, 2) if impressions > 0 else 0.0

    camp_stmt = (
        select(
            AdCampaign.id,
            AdCampaign.name,
            func.sum(case((AdEvent.event_type == "REQUEST", 1), else_=0)),
            func.sum(case((AdEvent.event_type == "IMPRESSION", 1), else_=0)),
            func.sum(case((AdEvent.event_type == "CLICK", 1), else_=0)),
        )
        .join(AdEvent, AdEvent.campaign_id == AdCampaign.id)
        .where(*filters)
        .group_by(AdCampaign.id, AdCampaign.name)
    )
    by_campaign: list[AdAnalyticsBreakdownItem] = []
    for cid, cname, r, i, c in (await db.execute(camp_stmt)).all():
        imp_i = int(i or 0)
        clk_i = int(c or 0)
        by_campaign.append(
            AdAnalyticsBreakdownItem(
                id=str(cid),
                name=cname,
                requests=int(r or 0),
                impressions=imp_i,
                clicks=clk_i,
                ctr_percent=round((clk_i / imp_i) * 100.0, 2) if imp_i > 0 else 0.0,
            )
        )

    place_stmt = (
        select(
            AdPlacement.id,
            AdPlacement.name,
            func.sum(case((AdEvent.event_type == "REQUEST", 1), else_=0)),
            func.sum(case((AdEvent.event_type == "IMPRESSION", 1), else_=0)),
            func.sum(case((AdEvent.event_type == "CLICK", 1), else_=0)),
        )
        .join(AdEvent, AdEvent.placement_id == AdPlacement.id)
        .where(*filters)
        .group_by(AdPlacement.id, AdPlacement.name)
    )
    by_placement: list[AdAnalyticsBreakdownItem] = []
    for pid, pname, r, i, c in (await db.execute(place_stmt)).all():
        imp_i = int(i or 0)
        clk_i = int(c or 0)
        by_placement.append(
            AdAnalyticsBreakdownItem(
                id=str(pid),
                name=pname,
                requests=int(r or 0),
                impressions=imp_i,
                clicks=clk_i,
                ctr_percent=round((clk_i / imp_i) * 100.0, 2) if imp_i > 0 else 0.0,
            )
        )

    return AdAnalyticsReport(
        requests=requests,
        impressions=impressions,
        clicks=clicks,
        ctr_percent=ctr,
        by_campaign=by_campaign,
        by_placement=by_placement,
    )
