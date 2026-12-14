from collections.abc import AsyncGenerator
from datetime import UTC, datetime, timedelta

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.models.admin import AdminUser, AdminUserRole, AuditLog


@pytest.fixture
async def ads_client() -> AsyncGenerator[
    tuple[AsyncClient, async_sessionmaker[AsyncSession]], None
]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")

    @event.listens_for(engine.sync_engine, "connect")
    def _enable_sqlite_fk(dbapi_conn: object, _record: object) -> None:
        cursor = dbapi_conn.cursor()  # type: ignore[attr-defined]
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as db:
        roles = await ensure_default_rbac(db)
        super_admin = AdminUser(
            email="ads-admin@example.gov.in",
            full_name="Ads Super Admin",
            password_hash=hash_password("AdsSuperPass#2026"),
            is_active=True,
        )
        viewer = AdminUser(
            email="ads-viewer@example.gov.in",
            full_name="Ads Viewer",
            password_hash=hash_password("AdsViewerPass#2026"),
            is_active=True,
        )
        db.add_all([super_admin, viewer])
        await db.flush()
        db.add_all(
            [
                AdminUserRole(user_id=super_admin.id, role_id=roles["SUPER_ADMIN"].id),
                AdminUserRole(user_id=viewer.id, role_id=roles["VIEWER"].id),
            ]
        )
        await db.commit()

    app = create_app()

    async def _override_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db_session] = _override_db

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client, session_factory

    app.dependency_overrides.clear()
    await engine.dispose()


async def _login(client: AsyncClient, email: str, password: str) -> str:
    resp = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200, resp.text
    return resp.json()["data"]["csrf_token"]


@pytest.mark.asyncio
async def test_ads_rbac_and_validation(
    ads_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = ads_client

    # Viewer cannot create placements or manage settings
    viewer_csrf = await _login(client, "ads-viewer@example.gov.in", "AdsViewerPass#2026")
    forbidden_place = await client.post(
        "/api/v1/admin/ads/placements",
        headers={"X-CSRF-Token": viewer_csrf},
        json={
            "placement_key": "home_header",
            "name": "Homepage Header",
            "page_type": "HOMEPAGE",
            "position": "HEADER",
        },
    )
    assert forbidden_place.status_code == 403

    super_csrf = await _login(client, "ads-admin@example.gov.in", "AdsSuperPass#2026")

    # Invalid destination URL rejected
    bad_url = await client.post(
        "/api/v1/admin/ads/campaigns",
        headers={"X-CSRF-Token": super_csrf},
        json={
            "name": "Bad Campaign",
            "advertiser_name": "Test",
            "campaign_type": "CUSTOM_IMAGE",
            "destination_url": "javascript:alert(1)",
        },
    )
    assert bad_url.status_code == 422

    # Custom HTML creative is sanitized
    html_camp = await client.post(
        "/api/v1/admin/ads/campaigns",
        headers={"X-CSRF-Token": super_csrf},
        json={
            "name": "HTML Banner",
            "advertiser_name": "Gov Edu",
            "campaign_type": "CUSTOM_HTML",
            "destination_url": "https://example.gov.in/course",
            "creatives": [
                {
                    "creative_type": "HTML",
                    "html_content": (
                        '<div>Safe</div><script>alert(1)</script><a href="javascript:evil()">x</a>'
                    ),
                }
            ],
        },
    )
    assert html_camp.status_code == 201
    saved_html = html_camp.json()["data"]["creatives"][0]["html_content"]
    assert "<script" not in saved_html
    assert "javascript:" not in saved_html


@pytest.mark.asyncio
async def test_placement_selection_scheduling_device_and_priority(
    ads_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = ads_client
    csrf = await _login(client, "ads-admin@example.gov.in", "AdsSuperPass#2026")

    # Create disabled placement
    p_resp = await client.post(
        "/api/v1/admin/ads/placements",
        headers={"X-CSRF-Token": csrf},
        json={
            "placement_key": "home_header",
            "name": "Homepage Header",
            "page_type": "HOMEPAGE",
            "position": "HEADER",
            "device_targeting": ["DESKTOP", "MOBILE"],
            "is_enabled": False,
        },
    )
    assert p_resp.status_code == 201
    placement_id = p_resp.json()["data"]["id"]

    # Disabled placement returns null
    serve_disabled = await client.get(
        "/api/v1/ads/serve",
        params={"page_type": "HOMEPAGE", "position": "HEADER", "device": "DESKTOP"},
    )
    assert serve_disabled.status_code == 200
    assert serve_disabled.json()["data"] is None

    # Enable placement
    enable_resp = await client.put(
        f"/api/v1/admin/ads/placements/{placement_id}",
        headers={"X-CSRF-Token": csrf},
        json={
            "placement_key": "home_header",
            "name": "Homepage Header",
            "page_type": "HOMEPAGE",
            "position": "HEADER",
            "device_targeting": ["DESKTOP", "MOBILE"],
            "is_enabled": True,
        },
    )
    assert enable_resp.status_code == 200

    now = datetime.now(UTC)
    # Expired campaign (ignored)
    await client.post(
        "/api/v1/admin/ads/campaigns",
        headers={"X-CSRF-Token": csrf},
        json={
            "name": "Expired Campaign",
            "advertiser_name": "Old Advertiser",
            "campaign_type": "CUSTOM_IMAGE",
            "placement_id": placement_id,
            "destination_url": "https://example.gov.in/old",
            "start_at": (now - timedelta(days=10)).isoformat(),
            "end_at": (now - timedelta(days=1)).isoformat(),
            "priority": 1,
            "is_active": True,
            "creatives": [
                {"creative_type": "IMAGE", "image_url": "https://example.gov.in/old.png"}
            ],
        },
    )

    # Active Desktop-only high priority campaign
    high_camp = await client.post(
        "/api/v1/admin/ads/campaigns",
        headers={"X-CSRF-Token": csrf},
        json={
            "name": "Desktop Priority 10",
            "advertiser_name": "Edu Partner",
            "campaign_type": "SPONSORED",
            "placement_id": placement_id,
            "destination_url": "https://example.gov.in/books",
            "start_at": (now - timedelta(days=1)).isoformat(),
            "end_at": (now + timedelta(days=5)).isoformat(),
            "priority": 10,
            "target_devices": ["DESKTOP"],
            "is_active": True,
            "is_sponsored": True,
            "sponsored_label_en": "Sponsored",
            "creatives": [
                {
                    "creative_type": "IMAGE",
                    "title": "Exam Prep Guide",
                    "image_url": "https://example.gov.in/banner.png",
                }
            ],
        },
    )
    assert high_camp.status_code == 201
    high_id = high_camp.json()["data"]["id"]

    # Desktop receives the active priority-10 sponsored campaign
    serve_desktop = await client.get(
        "/api/v1/ads/serve",
        params={"page_type": "HOMEPAGE", "position": "HEADER", "device": "DESKTOP"},
    )
    assert serve_desktop.status_code == 200
    served = serve_desktop.json()["data"]
    assert served["campaign_id"] == high_id
    assert served["is_sponsored"] is True

    # Mobile has no eligible campaign, falls back safely (creative=None)
    serve_mobile = await client.get(
        "/api/v1/ads/serve",
        params={"page_type": "HOMEPAGE", "position": "HEADER", "device": "MOBILE"},
    )
    assert serve_mobile.status_code == 200
    assert serve_mobile.json()["data"]["campaign_id"] is None

    # Tablet is not in placement device_targeting -> returns None
    serve_tablet = await client.get(
        "/api/v1/ads/serve",
        params={"page_type": "HOMEPAGE", "position": "HEADER", "device": "TABLET"},
    )
    assert serve_tablet.json()["data"] is None


@pytest.mark.asyncio
async def test_consent_dedupe_analytics_and_adsense_config(
    ads_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, session_factory = ads_client
    csrf = await _login(client, "ads-admin@example.gov.in", "AdsSuperPass#2026")

    # Configure AdSense and Consent Policy
    await client.put(
        "/api/v1/admin/ads/settings/google_adsense",
        headers={"X-CSRF-Token": csrf},
        json={
            "is_enabled": True,
            "publisher_id": "ca-pub-1234567890123456",
            "script_loading_mode": "CONSENT_REQUIRED",
        },
    )
    await client.put(
        "/api/v1/admin/ads/settings/consent_policy",
        headers={"X-CSRF-Token": csrf},
        json={
            "is_enabled": True,
            "script_loading_mode": "CONSENT_REQUIRED",
            "config_json": {
                "consent_required": True,
                "privacy_policy_url": "/hi/privacy-policy",
                "cookie_policy_url": "/hi/cookie-policy",
                "disallowed_page_types": ["SEARCH"],
            },
        },
    )

    cfg = await client.get("/api/v1/ads/config")
    assert cfg.status_code == 200
    assert cfg.json()["data"]["adsense_enabled"] is True
    assert cfg.json()["data"]["consent_required"] is True

    p_resp = await client.post(
        "/api/v1/admin/ads/placements",
        headers={"X-CSRF-Token": csrf},
        json={
            "placement_key": "sidebar_top",
            "name": "Sidebar Top",
            "page_type": "ALL",
            "position": "SIDEBAR_TOP",
            "is_enabled": True,
        },
    )
    placement_id = p_resp.json()["data"]["id"]

    c_resp = await client.post(
        "/api/v1/admin/ads/campaigns",
        headers={"X-CSRF-Token": csrf},
        json={
            "name": "Test Analytics Campaign",
            "advertiser_name": "Org",
            "campaign_type": "CUSTOM_IMAGE",
            "placement_id": placement_id,
            "destination_url": "https://example.gov.in",
            "is_active": True,
            "creatives": [{"creative_type": "IMAGE", "image_url": "https://example.gov.in/a.png"}],
        },
    )
    campaign_id = c_resp.json()["data"]["id"]

    # Impression without consent blocked when consent_required=True
    no_consent = await client.post(
        "/api/v1/ads/events",
        json={
            "event_type": "IMPRESSION",
            "placement_id": placement_id,
            "campaign_id": campaign_id,
            "device_category": "DESKTOP",
            "consent_granted": False,
        },
    )
    assert no_consent.status_code == 200
    assert no_consent.json()["data"]["recorded"] is False
    assert no_consent.json()["data"]["reason"] == "CONSENT_REQUIRED"

    # With consent: first impression recorded, duplicate in same minute deduplicated
    imp1 = await client.post(
        "/api/v1/ads/events",
        json={
            "event_type": "IMPRESSION",
            "placement_id": placement_id,
            "campaign_id": campaign_id,
            "device_category": "DESKTOP",
            "consent_granted": True,
        },
    )
    assert imp1.json()["data"]["recorded"] is True

    imp2 = await client.post(
        "/api/v1/ads/events",
        json={
            "event_type": "IMPRESSION",
            "placement_id": placement_id,
            "campaign_id": campaign_id,
            "device_category": "DESKTOP",
            "consent_granted": True,
        },
    )
    assert imp2.json()["data"]["recorded"] is False
    assert imp2.json()["data"]["deduplicated"] is True

    clk = await client.post(
        "/api/v1/ads/events",
        json={
            "event_type": "CLICK",
            "placement_id": placement_id,
            "campaign_id": campaign_id,
            "device_category": "DESKTOP",
            "consent_granted": True,
        },
    )
    assert clk.json()["data"]["recorded"] is True

    analytics = await client.get("/api/v1/admin/ads/analytics")
    assert analytics.status_code == 200
    report = analytics.json()["data"]
    assert report["impressions"] == 1
    assert report["clicks"] == 1
    assert report["ctr_percent"] == 100.0

    async with session_factory() as db:
        logs = (await db.execute(select(AuditLog))).scalars().all()
        assert any(log.entity_type == "ad_placement" for log in logs)
        assert any(log.entity_type == "ad_campaign" for log in logs)
        assert any(log.entity_type == "ad_provider_setting" for log in logs)
