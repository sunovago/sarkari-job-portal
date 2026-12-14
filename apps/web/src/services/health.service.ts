import { apiClient } from "@/lib/api-client";
import type { HealthResponse, SystemInfoResponse } from "@sarkari/shared";

export async function getBackendHealth(): Promise<HealthResponse | null> {
  try {
    return await apiClient.get<HealthResponse>("/api/v1/health/ready", {
      timeoutMs: 2500,
    });
  } catch {
    return null;
  }
}

export async function getSystemInfo(): Promise<SystemInfoResponse | null> {
  try {
    return await apiClient.get<SystemInfoResponse>("/api/v1/system/info", {
      timeoutMs: 2500,
    });
  } catch {
    return null;
  }
}
