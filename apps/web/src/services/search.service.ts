import type { Locale, SearchResponse, SearchResultItem } from "@sarkari/shared";
import { fetchGlobalSearch } from "@/services/categories.service";

export interface SearchQueryParams {
  query: string;
  locale: Locale;
  limit?: number;
}

export interface SearchServiceResult {
  status: "pending_backend" | "success";
  data: SearchResponse;
}

/**
 * Search portal content via the FastAPI `/api/v1/search` endpoint.
 * Falls back to `pending_backend` when the backend is offline or unavailable.
 */
export async function searchPortalContent(
  params: SearchQueryParams
): Promise<SearchServiceResult> {
  const trimmed = params.query.trim();
  if (!trimmed) {
    return {
      status: "success",
      data: {
        query: "",
        total: 0,
        items: [],
      },
    };
  }

  const limit = params.limit ?? 8;
  const response = await fetchGlobalSearch({
    q: trimmed,
    limit,
    language: params.locale,
  });

  if (response.status === "unavailable") {
    return {
      status: "pending_backend",
      data: {
        query: trimmed,
        total: 0,
        items: [],
      },
    };
  }

  if (response.status === "error") {
    throw new Error(response.errorMessage ?? "Search request failed");
  }

  const items: SearchResultItem[] = [
    ...response.data.jobs.map((job) => ({
      id: job.id,
      title: job.title,
      type: "job" as const,
      department: job.department ?? job.organization ?? "",
      publishedAt: job.publishedAt ?? job.lastUpdated ?? "",
      href: `/${params.locale}/jobs/${job.slug}`,
    })),
    ...response.data.results.map((result) => ({
      id: result.id,
      title: result.title,
      type: "result" as const,
      department: result.organization ?? result.recruitmentBoard ?? "",
      publishedAt: result.publishedAt ?? result.lastUpdated ?? "",
      href: `/${params.locale}/results/${result.slug}`,
    })),
    ...response.data.admitCards.map((card) => ({
      id: card.id,
      title: card.title,
      type: "admit_card" as const,
      department: card.organization ?? card.recruitmentBoard ?? "",
      publishedAt: card.releaseDate ?? card.examinationDate ?? "",
      href: `/${params.locale}/admit-cards/${card.slug}`,
    })),
    ...response.data.answerKeys.map((key) => ({
      id: key.id,
      title: key.title,
      type: "answer_key" as const,
      department: key.organization ?? "",
      publishedAt: key.publishedAt ?? "",
      href: `/${params.locale}/answer-keys/${key.slug}`,
    })),
  ].slice(0, limit);

  return {
    status: "success",
    data: {
      query: response.data.query || trimmed,
      total: response.data.total,
      items,
    },
  };
}
