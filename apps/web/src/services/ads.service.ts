import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/admin";
import type {
  AdAnalyticsReport,
  AdCampaignItem,
  AdDeviceType,
  AdPageType,
  AdPlacementItem,
  AdPosition,
  AdProviderSettingItem,
  PublicAdConfig,
  PublicAdServe,
} from "@/types/ads";

export const publicAdsService = {
  getConfig: () => apiClient.get<ApiResponse<PublicAdConfig>>("/api/v1/ads/config"),
  serve: (params: {
    page_type: AdPageType;
    position: AdPosition;
    device: AdDeviceType;
    placement_key?: string;
  }) => {
    const qs = new URLSearchParams({
      page_type: params.page_type,
      position: params.position,
      device: params.device,
    });
    if (params.placement_key) qs.set("placement_key", params.placement_key);
    return apiClient.get<ApiResponse<PublicAdServe | null>>(`/api/v1/ads/serve?${qs.toString()}`);
  },
  trackEvent: (payload: {
    event_type: "REQUEST" | "IMPRESSION" | "CLICK";
    placement_id?: string | null;
    campaign_id?: string | null;
    device_category: AdDeviceType;
    page_type?: string;
    consent_granted: boolean;
  }) =>
    apiClient.post<ApiResponse<{ recorded: boolean; deduplicated: boolean; reason?: string }>>(
      "/api/v1/ads/events",
      payload
    ),
};

const ADMIN_ADS = "/api/v1/admin/ads";

export const adminAdsService = {
  listPlacements: () => apiClient.get<ApiResponse<AdPlacementItem[]>>(`${ADMIN_ADS}/placements`),
  createPlacement: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdPlacementItem>>(`${ADMIN_ADS}/placements`, payload),
  updatePlacement: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdPlacementItem>>(`${ADMIN_ADS}/placements/${id}`, payload),
  deletePlacement: (id: string) =>
    apiClient.delete<ApiResponse<{ deleted: boolean }>>(`${ADMIN_ADS}/placements/${id}`),

  listCampaigns: () => apiClient.get<ApiResponse<AdCampaignItem[]>>(`${ADMIN_ADS}/campaigns`),
  getCampaign: (id: string) =>
    apiClient.get<ApiResponse<AdCampaignItem>>(`${ADMIN_ADS}/campaigns/${id}`),
  createCampaign: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdCampaignItem>>(`${ADMIN_ADS}/campaigns`, payload),
  updateCampaign: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdCampaignItem>>(`${ADMIN_ADS}/campaigns/${id}`, payload),
  toggleCampaign: (id: string) =>
    apiClient.post<ApiResponse<AdCampaignItem>>(`${ADMIN_ADS}/campaigns/${id}/toggle`),
  deleteCampaign: (id: string) =>
    apiClient.delete<ApiResponse<{ deleted: boolean }>>(`${ADMIN_ADS}/campaigns/${id}`),

  getAnalytics: (params?: { start_at?: string; end_at?: string }) => {
    const qs = new URLSearchParams();
    if (params?.start_at) qs.set("start_at", params.start_at);
    if (params?.end_at) qs.set("end_at", params.end_at);
    const suffix = qs.toString();
    return apiClient.get<ApiResponse<AdAnalyticsReport>>(
      `${ADMIN_ADS}/analytics${suffix ? `?${suffix}` : ""}`
    );
  },

  listSettings: () => apiClient.get<ApiResponse<AdProviderSettingItem[]>>(`${ADMIN_ADS}/settings`),
  upsertSetting: (providerCode: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdProviderSettingItem>>(
      `${ADMIN_ADS}/settings/${providerCode}`,
      payload
    ),
};
