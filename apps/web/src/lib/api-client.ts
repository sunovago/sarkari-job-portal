import { env } from "@/config/env";
import type { ApiErrorDetail } from "@sarkari/shared";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly detail?: ApiErrorDetail;

  constructor(message: string, status: number, detail?: ApiErrorDetail) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.detail = detail;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
}

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, timeoutMs = 8000, headers, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${env.apiUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  const method = (rest.method ?? "GET").toUpperCase();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const csrfToken =
    method !== "GET" && method !== "HEAD" ? getCookieValue("admin_csrf_token") : null;

  try {
    const response = await fetch(url, {
      ...rest,
      credentials: rest.credentials ?? "include",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(!isFormData && body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        ...headers,
      },
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      cache: rest.cache ?? "no-store",
    });

    if (!response.ok) {
      let errorDetail: ApiErrorDetail | undefined;
      try {
        const parsed = (await response.json()) as { error?: ApiErrorDetail };
        errorDetail = parsed.error;
      } catch {
        // Non-JSON error response
      }
      throw new ApiClientError(
        errorDetail?.message ?? `Request failed with status ${response.status}`,
        response.status,
        errorDetail
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError("API request timed out", 408);
    }
    throw new ApiClientError(
      error instanceof Error ? error.message : "Network error while contacting API",
      0
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
  postForm: <T>(path: string, formData: FormData, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body: formData }),
};
