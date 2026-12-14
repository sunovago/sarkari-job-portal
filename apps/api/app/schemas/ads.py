from datetime import datetime
from typing import Any, Literal
from urllib.parse import urlparse
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

PageType = Literal[
    "ALL",
    "HOMEPAGE",
    "JOB_LISTING",
    "JOB_DETAIL",
    "RESULTS",
    "RESULT_DETAIL",
    "ADMIT_CARDS",
    "ANSWER_KEYS",
    "CATEGORY",
    "SEARCH",
    "CMS_PAGE",
]

AdPosition = Literal[
    "HEADER",
    "BELOW_HEADER",
    "ABOVE_CONTENT",
    "IN_CONTENT",
    "BETWEEN_CONTENT",
    "SIDEBAR_TOP",
    "SIDEBAR_MIDDLE",
    "SIDEBAR_BOTTOM",
    "BELOW_CONTENT",
    "FOOTER",
]

DeviceType = Literal["DESKTOP", "TABLET", "MOBILE"]
CampaignType = Literal[
    "ADSENSE",
    "THIRD_PARTY_NETWORK",
    "CUSTOM_IMAGE",
    "CUSTOM_HTML",
    "SPONSORED",
]
CreativeType = Literal["IMAGE", "HTML", "ADSENSE_UNIT", "THIRD_PARTY_TAG"]


def _validate_http_url(value: str | None) -> str | None:
    if value is None or value == "":
        return None
    parsed = urlparse(value.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must use http:// or https:// with a valid host")
    return value.strip()


class AdBaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra="forbid")


class AdPlacementUpsert(AdBaseSchema):
    placement_key: str = Field(min_length=2, max_length=100, pattern=r"^[a-z0-9_-]+$")
    name: str = Field(min_length=2, max_length=160)
    page_type: PageType = "ALL"
    position: AdPosition
    device_targeting: list[DeviceType] = Field(
        default_factory=lambda: ["DESKTOP", "TABLET", "MOBILE"], min_length=1
    )
    ad_format: Literal[
        "BANNER", "LEADERBOARD", "RECTANGLE", "NATIVE", "RESPONSIVE", "CUSTOM_HTML"
    ] = "RESPONSIVE"
    is_enabled: bool = False
    priority: int = Field(default=100, ge=1, le=10000)
    start_at: datetime | None = None
    end_at: datetime | None = None
    frequency_cap: int | None = Field(default=None, ge=1, le=1000)
    is_responsive: bool = True
    fallback_behavior: Literal["HIDE", "HOUSE_MESSAGE"] = "HIDE"
    adsense_slot_id: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def validate_dates(self) -> "AdPlacementUpsert":
        if self.start_at and self.end_at and self.start_at > self.end_at:
            raise ValueError("start_at must be before or equal to end_at")
        return self


class AdPlacementItem(AdBaseSchema):
    id: UUID
    placement_key: str
    name: str
    page_type: str
    position: str
    device_targeting: list[str]
    ad_format: str
    is_enabled: bool
    priority: int
    start_at: datetime | None = None
    end_at: datetime | None = None
    frequency_cap: int | None = None
    is_responsive: bool
    fallback_behavior: str
    adsense_slot_id: str | None = None
    created_at: datetime
    updated_at: datetime


class AdCreativeInput(AdBaseSchema):
    creative_type: CreativeType
    title: str | None = Field(default=None, max_length=200)
    media_id: UUID | None = None
    image_url: str | None = Field(default=None, max_length=500)
    alt_text: str | None = Field(default=None, max_length=255)
    html_content: str | None = Field(default=None, max_length=20000)
    adsense_slot_id: str | None = Field(default=None, max_length=64)
    width: int | None = Field(default=None, ge=1, le=4000)
    height: int | None = Field(default=None, ge=1, le=4000)
    is_active: bool = True

    @field_validator("image_url")
    @classmethod
    def check_image_url(cls, value: str | None) -> str | None:
        return _validate_http_url(value)


class AdCreativeItem(AdCreativeInput):
    id: UUID
    campaign_id: UUID


class AdCampaignUpsert(AdBaseSchema):
    name: str = Field(min_length=2, max_length=200)
    advertiser_name: str = Field(min_length=2, max_length=200)
    campaign_type: CampaignType
    placement_id: UUID | None = None
    destination_url: str | None = Field(default=None, max_length=500)
    start_at: datetime | None = None
    end_at: datetime | None = None
    priority: int = Field(default=100, ge=1, le=10000)
    weight: int = Field(default=100, ge=1, le=1000)
    target_devices: list[DeviceType] = Field(
        default_factory=lambda: ["DESKTOP", "TABLET", "MOBILE"], min_length=1
    )
    is_active: bool = False
    is_sponsored: bool = False
    sponsored_label_hi: str | None = Field(default=None, max_length=100)
    sponsored_label_en: str | None = Field(default=None, max_length=100)
    notes: str | None = Field(default=None, max_length=2000)
    creatives: list[AdCreativeInput] = Field(default_factory=list)

    @field_validator("destination_url")
    @classmethod
    def check_destination_url(cls, value: str | None) -> str | None:
        return _validate_http_url(value)

    @model_validator(mode="after")
    def validate_dates(self) -> "AdCampaignUpsert":
        if self.start_at and self.end_at and self.start_at > self.end_at:
            raise ValueError("start_at must be before or equal to end_at")
        return self


class AdCampaignItem(AdBaseSchema):
    id: UUID
    name: str
    advertiser_name: str
    campaign_type: str
    placement_id: UUID | None = None
    destination_url: str | None = None
    start_at: datetime | None = None
    end_at: datetime | None = None
    priority: int
    weight: int
    target_devices: list[str]
    is_active: bool
    is_sponsored: bool
    sponsored_label_hi: str | None = None
    sponsored_label_en: str | None = None
    notes: str | None = None
    creatives: list[AdCreativeItem] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class AdProviderSettingUpsert(AdBaseSchema):
    is_enabled: bool = False
    publisher_id: str | None = Field(default=None, max_length=120)
    script_loading_mode: Literal["CONSENT_REQUIRED", "DISABLED"] = "CONSENT_REQUIRED"
    config_json: dict[str, Any] | None = None


class AdProviderSettingItem(AdProviderSettingUpsert):
    id: UUID
    provider_code: str
    updated_at: datetime


class PublicAdConfigResponse(AdBaseSchema):
    adsense_enabled: bool
    adsense_publisher_id: str | None = None
    script_loading_mode: str
    consent_required: bool
    privacy_policy_url: str
    cookie_policy_url: str
    disallowed_page_types: list[str] = Field(default_factory=list)


class PublicAdCreativePayload(AdBaseSchema):
    id: UUID
    creative_type: str
    title: str | None = None
    image_url: str | None = None
    alt_text: str | None = None
    html_content: str | None = None
    adsense_slot_id: str | None = None
    width: int | None = None
    height: int | None = None


class PublicAdServeResponse(AdBaseSchema):
    placement_id: UUID
    placement_key: str
    position: str
    ad_format: str
    is_responsive: bool
    fallback_behavior: str
    campaign_id: UUID | None = None
    campaign_type: str | None = None
    destination_url: str | None = None
    is_sponsored: bool = False
    sponsored_label_hi: str | None = None
    sponsored_label_en: str | None = None
    creative: PublicAdCreativePayload | None = None


class PublicAdEventRequest(AdBaseSchema):
    event_type: Literal["REQUEST", "IMPRESSION", "CLICK"]
    placement_id: UUID | None = None
    campaign_id: UUID | None = None
    device_category: Literal["DESKTOP", "TABLET", "MOBILE", "UNKNOWN"] = "DESKTOP"
    page_type: str | None = Field(default=None, max_length=40)
    consent_granted: bool = False


class PublicAdEventResponse(AdBaseSchema):
    recorded: bool
    deduplicated: bool = False
    reason: str | None = None


class AdAnalyticsBreakdownItem(AdBaseSchema):
    id: str
    name: str
    requests: int
    impressions: int
    clicks: int
    ctr_percent: float


class AdAnalyticsReport(AdBaseSchema):
    requests: int
    impressions: int
    clicks: int
    ctr_percent: float
    by_campaign: list[AdAnalyticsBreakdownItem]
    by_placement: list[AdAnalyticsBreakdownItem]
