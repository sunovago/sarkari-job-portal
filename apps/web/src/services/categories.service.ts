import type {
  CategoryContentResponse,
  CategoryItem,
  CategoryType,
  GlobalSearchQuery,
  GlobalSearchResponse,
} from "@sarkari/shared";
import { ApiClientError, apiClient } from "@/lib/api-client";
import { snakeToCamelKeys, unwrapApiData } from "@/lib/api-mappers";
import { isValidSlug } from "@/lib/url-safety";

export interface CategoryContentFetchResult {
  status: "ok" | "unavailable" | "error";
  data: CategoryContentResponse;
  errorMessage?: string;
}

export interface GlobalSearchFetchResult {
  status: "ok" | "unavailable" | "error";
  data: GlobalSearchResponse;
  errorMessage?: string;
}

function emptyCategoryContent(slug: string): CategoryContentResponse {
  return {
    categorySlug: slug,
    jobs: [],
    results: [],
    admitCards: [],
    answerKeys: [],
  };
}

function emptySearchResponse(query: GlobalSearchQuery): GlobalSearchResponse {
  return {
    query: query.q ?? "",
    total: 0,
    page: query.page ?? 1,
    limit: query.limit ?? 12,
    totalPages: 0,
    jobs: [],
    results: [],
    admitCards: [],
    answerKeys: [],
  };
}

/**
 * Future API contract: GET /api/v1/categories
 */
export async function fetchCategoriesFromApi(type?: CategoryType): Promise<CategoryItem[]> {
  try {
    const qs = type ? `?type=${encodeURIComponent(type)}` : "";
    const raw = await apiClient.get<unknown>(`/api/v1/categories${qs}`, { timeoutMs: 2500 });
    const items = unwrapApiData<CategoryItem[]>(raw);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

/**
 * Fetch published content in a category from `/api/v1/categories/{slug}/content`.
 */
export async function fetchCategoryContent(
  slug: string,
  language: "hi" | "en"
): Promise<CategoryContentFetchResult> {
  if (!isValidSlug(slug)) {
    return { status: "unavailable", data: emptyCategoryContent(slug) };
  }
  try {
    const raw = await apiClient.get<unknown>(
      `/api/v1/categories/${encodeURIComponent(slug)}/content?language=${language}`,
      { timeoutMs: 2500 }
    );
    const data = unwrapApiData<CategoryContentResponse>(raw);
    return {
      status: "ok",
      data: {
        categorySlug: data.categorySlug ?? slug,
        jobs: Array.isArray(data.jobs) ? data.jobs : [],
        results: Array.isArray(data.results) ? data.results : [],
        admitCards: Array.isArray(data.admitCards) ? data.admitCards : [],
        answerKeys: Array.isArray(data.answerKeys) ? data.answerKeys : [],
      },
    };
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 0)) {
      return { status: "unavailable", data: emptyCategoryContent(slug) };
    }
    return {
      status: "error",
      data: emptyCategoryContent(slug),
      errorMessage: error instanceof Error ? error.message : "Failed to load category content",
    };
  }
}

/**
 * Future API contract: GET /api/v1/search
 */
export async function fetchGlobalSearch(
  query: GlobalSearchQuery
): Promise<GlobalSearchFetchResult> {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.type && query.type !== "all") params.set("type", query.type);
  if (query.qualification) params.set("qualification", query.qualification);
  if (query.state) params.set("state", query.state);
  if (query.department) params.set("department", query.department);
  if (query.organization) params.set("organization", query.organization);
  if (query.examination_category) params.set("examination_category", query.examination_category);
  if (query.employment_type) params.set("employment_type", query.employment_type);
  if (query.year) params.set("year", query.year);
  if (query.status) params.set("status", query.status);
  if (query.sort_by) params.set("sort_by", query.sort_by);
  if (query.sort_order) params.set("sort_order", query.sort_order);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.language) params.set("language", query.language);

  try {
    const raw = await apiClient.get<unknown>(`/api/v1/search?${params.toString()}`, {
      timeoutMs: 3000,
    });

    const payload = unwrapApiData<Partial<GlobalSearchResponse>>(raw);
    const rawObj =
      raw && typeof raw === "object"
        ? (raw as {
            meta?: {
              total?: number;
              page?: number;
              limit?: number;
              page_size?: number;
              total_pages?: number;
              totalPages?: number;
            };
          })
        : undefined;
    const meta = rawObj?.meta ? snakeToCamelKeys<Record<string, unknown>>(rawObj.meta) : undefined;

    const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];
    const results = Array.isArray(payload?.results) ? payload.results : [];
    const admitCards = Array.isArray(payload?.admitCards) ? payload.admitCards : [];
    const answerKeys = Array.isArray(payload?.answerKeys) ? payload.answerKeys : [];

    const total =
      (typeof meta?.total === "number" ? meta.total : undefined) ??
      (typeof payload?.total === "number" ? payload.total : undefined) ??
      jobs.length + results.length + admitCards.length + answerKeys.length;
    const page =
      (typeof meta?.page === "number" ? meta.page : undefined) ??
      (typeof payload?.page === "number" ? payload.page : undefined) ??
      query.page ??
      1;
    const limit =
      (typeof meta?.limit === "number" ? meta.limit : undefined) ??
      (typeof meta?.pageSize === "number" ? meta.pageSize : undefined) ??
      (typeof payload?.limit === "number" ? payload.limit : undefined) ??
      query.limit ??
      12;
    const totalPages =
      (typeof meta?.totalPages === "number" ? meta.totalPages : undefined) ??
      (typeof payload?.totalPages === "number" ? payload.totalPages : undefined) ??
      (total > 0 ? Math.max(1, Math.ceil(total / Math.max(1, limit))) : 0);

    return {
      status: "ok",
      data: {
        query: payload?.query ?? query.q ?? "",
        jobs,
        results,
        admitCards,
        answerKeys,
        total,
        page,
        limit,
        totalPages,
      },
    };
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 0)) {
      return { status: "unavailable", data: emptySearchResponse(query) };
    }
    return {
      status: "error",
      data: emptySearchResponse(query),
      errorMessage: error instanceof Error ? error.message : "Search failed",
    };
  }
}
