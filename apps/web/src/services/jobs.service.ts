import type {
  JobDetail,
  JobListQuery,
  JobListingItem,
  PaginatedJobsResponse,
} from "@sarkari/shared";
import { ApiClientError, apiClient } from "@/lib/api-client";
import { unwrapApiData, unwrapPaginatedResponse } from "@/lib/api-mappers";
import { isValidJobSlug } from "@/lib/url-safety";

export interface JobsFetchResult {
  status: "ok" | "unavailable" | "error";
  data: PaginatedJobsResponse;
  errorMessage?: string;
}

export interface JobDetailFetchResult {
  status: "ok" | "not_found" | "unavailable" | "error";
  data: JobDetail | null;
  errorMessage?: string;
}

export interface RelatedJobsFetchResult {
  status: "ok" | "unavailable";
  items: JobListingItem[];
}

function buildQueryString(query: JobListQuery): string {
  const params = new URLSearchParams();
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category?.trim()) params.set("category", query.category.trim());
  if (query.qualification?.trim()) params.set("qualification", query.qualification.trim());
  if (query.state?.trim()) params.set("state", query.state.trim());
  if (query.department?.trim()) params.set("department", query.department.trim());
  if (query.status?.trim()) params.set("status", query.status.trim());
  if (query.employment_type?.trim()) params.set("employment_type", query.employment_type.trim());
  if (query.sort_by) params.set("sort_by", query.sort_by);
  if (query.sort_order) params.set("sort_order", query.sort_order);
  if (query.language) params.set("language", query.language);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function emptyPaginatedResponse(query: JobListQuery): PaginatedJobsResponse {
  return {
    items: [],
    total: 0,
    page: query.page ?? 1,
    limit: query.limit ?? 12,
    totalPages: 0,
  };
}

/**
 * Fetch paginated job listings from the future FastAPI `/api/v1/jobs` endpoint.
 * When the endpoint is not yet implemented (404) or backend is offline (status 0),
 * returns `status: "unavailable"` with an empty list rather than fabricating records.
 */
export async function fetchJobs(query: JobListQuery): Promise<JobsFetchResult> {
  try {
    const qs = buildQueryString(query);
    const raw = await apiClient.get<unknown>(`/api/v1/jobs${qs}`, {
      timeoutMs: 3000,
    });
    const data = unwrapPaginatedResponse<JobListingItem>(raw, query.page ?? 1, query.limit ?? 12);
    return { status: "ok", data };
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 0)) {
      return {
        status: "unavailable",
        data: emptyPaginatedResponse(query),
      };
    }
    return {
      status: "error",
      data: emptyPaginatedResponse(query),
      errorMessage: error instanceof Error ? error.message : "Failed to load jobs",
    };
  }
}

export async function fetchJobBySlug(
  slug: string,
  language?: "hi" | "en"
): Promise<JobDetailFetchResult> {
  if (!isValidJobSlug(slug)) {
    return { status: "not_found", data: null };
  }

  try {
    const qs = language ? `?language=${language}` : "";
    const raw = await apiClient.get<unknown>(`/api/v1/jobs/${encodeURIComponent(slug)}${qs}`, {
      timeoutMs: 3000,
    });
    const data = unwrapApiData<JobDetail>(raw);
    return { status: "ok", data };
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 404 || error.status === 0) {
        return { status: "unavailable", data: null };
      }
      return { status: "error", data: null, errorMessage: error.message };
    }
    return { status: "error", data: null, errorMessage: "Failed to load job details" };
  }
}

export async function fetchRelatedJobs(
  slug: string,
  language?: "hi" | "en",
  limit = 4
): Promise<RelatedJobsFetchResult> {
  if (!isValidJobSlug(slug)) {
    return { status: "unavailable", items: [] };
  }

  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (language) params.set("language", language);
    const raw = await apiClient.get<unknown>(
      `/api/v1/jobs/related/${encodeURIComponent(slug)}?${params.toString()}`,
      { timeoutMs: 2500 }
    );
    const items = unwrapApiData<JobListingItem[]>(raw);
    return { status: "ok", items: Array.isArray(items) ? items : [] };
  } catch {
    return { status: "unavailable", items: [] };
  }
}
