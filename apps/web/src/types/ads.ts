export type AdPageType =
  | "ALL"
  | "HOMEPAGE"
  | "JOB_LISTING"
  | "JOB_DETAIL"
  | "RESULTS"
  | "RESULT_DETAIL"
  | "ADMIT_CARDS"
  | "ANSWER_KEYS"
  | "CATEGORY"
  | "SEARCH"
  | "CMS_PAGE";

export type AdPosition =
  | "HEADER"
  | "BELOW_HEADER"
  | "ABOVE_CONTENT"
  | "IN_CONTENT"
  | "BETWEEN_CONTENT"
  | "SIDEBAR_TOP"
  | "SIDEBAR_MIDDLE"
  | "SIDEBAR_BOTTOM"
  | "BELOW_CONTENT"
  | "FOOTER";

export type AdDeviceType = "DESKTOP" | "TABLET" | "MOBILE";

export type AdCampaignType =
  | "ADSENSE"
  | "THIRD_PARTY_NETWORK"
  | "CUSTOM_IMAGE"
  | "CUSTOM_HTML"
  | "SPONSORED";

export interface PublicAdConfig {
  adsense_enabled: boolean;
  adsense_publisher_id: string | null;
  script_loading_mode: string;
  consent_required: boolean;
  privacy_policy_url: string;
  cookie_policy_url: string;
  disallowed_page_types: string[];
}

export interface PublicAdCreative {
  id: string;
  creative_type: "IMAGE" | "HTML" | "ADSENSE_UNIT" | "THIRD_PARTY_TAG";
  title: string | null;
  image_url: string | null;
  alt_text: string | null;
  html_content: string | null;
  adsense_slot_id: string | null;
  width: number | null;
  height: number | null;
}

export interface PublicAdServe {
  placement_id: string;
  placement_key: string;
  position: AdPosition;
  ad_format: string;
  is_responsive: boolean;
  fallback_behavior: "HIDE" | "HOUSE_MESSAGE";
  campaign_id: string | null;
  campaign_type: AdCampaignType | null;
  destination_url: string | null;
  is_sponsored: boolean;
  sponsored_label_hi: string | null;
  sponsored_label_en: string | null;
  creative: PublicAdCreative | null;
}

export interface AdPlacementItem {
  id: string;
  placement_key: string;
  name: string;
  page_type: AdPageType;
  position: AdPosition;
  device_targeting: AdDeviceType[];
  ad_format: string;
  is_enabled: boolean;
  priority: number;
  start_at: string | null;
  end_at: string | null;
  frequency_cap: number | null;
  is_responsive: boolean;
  fallback_behavior: "HIDE" | "HOUSE_MESSAGE";
  adsense_slot_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdCreativeInput {
  creative_type: "IMAGE" | "HTML" | "ADSENSE_UNIT" | "THIRD_PARTY_TAG";
  title?: string | null;
  image_url?: string | null;
  alt_text?: string | null;
  html_content?: string | null;
  adsense_slot_id?: string | null;
  width?: number | null;
  height?: number | null;
  is_active: boolean;
}

export interface AdCampaignItem {
  id: string;
  name: string;
  advertiser_name: string;
  campaign_type: AdCampaignType;
  placement_id: string | null;
  destination_url: string | null;
  start_at: string | null;
  end_at: string | null;
  priority: number;
  weight: number;
  target_devices: AdDeviceType[];
  is_active: boolean;
  is_sponsored: boolean;
  sponsored_label_hi: string | null;
  sponsored_label_en: string | null;
  notes: string | null;
  creatives: Array<AdCreativeInput & { id: string; campaign_id: string }>;
  created_at: string;
  updated_at: string;
}

export interface AdProviderSettingItem {
  id: string;
  provider_code: string;
  is_enabled: boolean;
  publisher_id: string | null;
  script_loading_mode: "CONSENT_REQUIRED" | "DISABLED";
  config_json: Record<string, unknown> | null;
  updated_at: string;
}

export interface AdAnalyticsBreakdownItem {
  id: string;
  name: string;
  requests: number;
  impressions: number;
  clicks: number;
  ctr_percent: number;
}

export interface AdAnalyticsReport {
  requests: number;
  impressions: number;
  clicks: number;
  ctr_percent: number;
  by_campaign: AdAnalyticsBreakdownItem[];
  by_placement: AdAnalyticsBreakdownItem[];
}
