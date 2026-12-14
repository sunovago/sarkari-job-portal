import type {
  AdmitCardDetail,
  AdmitCardItemData,
  AnswerKeyDetail,
  AnswerKeyItemData,
  ExamListQuery,
  PaginatedResponse,
  RelatedExaminationRef,
  ResultDetail,
  ResultItem,
} from "@sarkari/shared";
import { ApiClientError, apiClient } from "@/lib/api-client";
import { unwrapApiData, unwrapPaginatedResponse } from "@/lib/api-mappers";
import { isValidSlug } from "@/lib/url-safety";

export interface ListFetchResult<T> {
  status: "ok" | "unavailable" | "error";
  data: PaginatedResponse<T>;
  errorMessage?: string;
}

export interface DetailFetchResult<T> {
  status: "ok" | "not_found" | "unavailable" | "error";
  data: T | null;
  errorMessage?: string;
}

function buildExamQueryString(query: ExamListQuery): string {
  const params = new URLSearchParams();
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.organization?.trim()) params.set("organization", query.organization.trim());
  if (query.category?.trim()) params.set("category", query.category.trim());
  if (query.state?.trim()) params.set("state", query.state.trim());
  if (query.year?.trim()) params.set("year", query.year.trim());
  if (query.status?.trim()) params.set("status", query.status.trim());
  if (query.type?.trim()) params.set("type", query.type.trim());
  if (query.sort_by) params.set("sort_by", query.sort_by);
  if (query.sort_order) params.set("sort_order", query.sort_order);
  if (query.language) params.set("language", query.language);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function emptyPage<T>(query: ExamListQuery): PaginatedResponse<T> {
  return {
    items: [],
    total: 0,
    page: query.page ?? 1,
    limit: query.limit ?? 12,
    totalPages: 0,
  };
}

async function fetchList<T>(endpoint: string, query: ExamListQuery): Promise<ListFetchResult<T>> {
  try {
    const qs = buildExamQueryString(query);
    const raw = await apiClient.get<unknown>(`${endpoint}${qs}`, {
      timeoutMs: 3000,
    });
    const data = unwrapPaginatedResponse<T>(raw, query.page ?? 1, query.limit ?? 12);
    return { status: "ok", data };
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 0)) {
      return { status: "unavailable", data: emptyPage<T>(query) };
    }
    return {
      status: "error",
      data: emptyPage<T>(query),
      errorMessage: error instanceof Error ? error.message : "Failed to load records",
    };
  }
}

async function fetchDetail<T>(
  endpoint: string,
  slug: string,
  language?: "hi" | "en"
): Promise<DetailFetchResult<T>> {
  if (!isValidSlug(slug)) {
    return { status: "not_found", data: null };
  }
  try {
    const qs = language ? `?language=${language}` : "";
    const raw = await apiClient.get<unknown>(`${endpoint}/${encodeURIComponent(slug)}${qs}`, {
      timeoutMs: 3000,
    });
    const data = unwrapApiData<T>(raw);
    return { status: "ok", data };
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 404 || error.status === 0) {
        return { status: "unavailable", data: null };
      }
      return { status: "error", data: null, errorMessage: error.message };
    }
    return { status: "error", data: null, errorMessage: "Failed to load record details" };
  }
}

export const fetchResults = (query: ExamListQuery) =>
  fetchList<ResultItem>("/api/v1/results", query);

export const fetchResultBySlug = (slug: string, language?: "hi" | "en") =>
  fetchDetail<ResultDetail>("/api/v1/results", slug, language);

export const fetchAdmitCards = (query: ExamListQuery) =>
  fetchList<AdmitCardItemData>("/api/v1/admit-cards", query);

export const fetchAdmitCardBySlug = (slug: string, language?: "hi" | "en") =>
  fetchDetail<AdmitCardDetail>("/api/v1/admit-cards", slug, language);

export const fetchAnswerKeys = (query: ExamListQuery) =>
  fetchList<AnswerKeyItemData>("/api/v1/answer-keys", query);

export const fetchAnswerKeyBySlug = (slug: string, language?: "hi" | "en") =>
  fetchDetail<AnswerKeyDetail>("/api/v1/answer-keys", slug, language);

export async function fetchRelatedExaminations(
  slug: string,
  language?: "hi" | "en"
): Promise<RelatedExaminationRef[]> {
  if (!isValidSlug(slug)) {
    return [];
  }
  try {
    const qs = language ? `?language=${language}` : "";
    const raw = await apiClient.get<unknown>(
      `/api/v1/examinations/${encodeURIComponent(slug)}/related${qs}`,
      { timeoutMs: 2500 }
    );
    const items = unwrapApiData<RelatedExaminationRef[]>(raw);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}
