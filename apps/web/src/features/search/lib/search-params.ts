import type { GlobalSearchSortBy, SearchContentType } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";

export const MAX_SEARCH_QUERY_LENGTH = 120;

const VALID_TYPES: readonly SearchContentType[] = [
  "all",
  "jobs",
  "results",
  "admit_cards",
  "answer_keys",
];

const VALID_SORTS: readonly GlobalSearchSortBy[] = [
  "relevance",
  "published_newest",
  "published_oldest",
  "title",
];

export interface SearchFilterState {
  qualification: string;
  state: string;
  department: string;
  organization: string;
  examination_category: string;
  employment_type: string;
  year: string;
  status: string;
}

export interface ParsedSearchState extends SearchFilterState {
  q: string;
  type: SearchContentType;
  sort_by: GlobalSearchSortBy;
  page: number;
}

export const EMPTY_FILTERS: SearchFilterState = {
  qualification: "",
  state: "",
  department: "",
  organization: "",
  examination_category: "",
  employment_type: "",
  year: "",
  status: "",
};

function cleanString(raw: string | string[] | undefined, maxLen = 80): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, maxLen);
}

function cleanYear(raw: string | string[] | undefined): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  return /^\d{4}$/.test(trimmed) ? trimmed : "";
}

export function parseSearchState(
  rawParams: Record<string, string | string[] | undefined>
): ParsedSearchState {
  const rawType = cleanString(rawParams.type, 20) as SearchContentType;
  const rawSort = cleanString(rawParams.sort_by, 24) as GlobalSearchSortBy;
  const rawPage = Number.parseInt(cleanString(rawParams.page, 6) || "1", 10);

  return {
    q: cleanString(rawParams.q, MAX_SEARCH_QUERY_LENGTH),
    type: VALID_TYPES.includes(rawType) ? rawType : "all",
    qualification: cleanString(rawParams.qualification),
    state: cleanString(rawParams.state),
    department: cleanString(rawParams.department),
    organization: cleanString(rawParams.organization),
    examination_category: cleanString(rawParams.examination_category),
    employment_type: cleanString(rawParams.employment_type),
    year: cleanYear(rawParams.year),
    status: cleanString(rawParams.status),
    sort_by: VALID_SORTS.includes(rawSort) ? rawSort : "relevance",
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

export function buildSearchUrl(
  locale: Locale,
  current: ParsedSearchState,
  updates: Partial<ParsedSearchState> = {},
  options: { resetPage?: boolean } = {}
): string {
  const next: ParsedSearchState = {
    ...current,
    ...updates,
    page: options.resetPage ? 1 : (updates.page ?? current.page),
  };

  const params = new URLSearchParams();
  if (next.q.trim()) params.set("q", next.q.trim().slice(0, MAX_SEARCH_QUERY_LENGTH));
  if (next.type !== "all") params.set("type", next.type);
  if (next.qualification.trim()) params.set("qualification", next.qualification.trim());
  if (next.state.trim()) params.set("state", next.state.trim());
  if (next.department.trim()) params.set("department", next.department.trim());
  if (next.organization.trim()) params.set("organization", next.organization.trim());
  if (next.examination_category.trim()) {
    params.set("examination_category", next.examination_category.trim());
  }
  if (next.employment_type.trim()) params.set("employment_type", next.employment_type.trim());
  if (next.year.trim()) params.set("year", next.year.trim());
  if (next.status.trim()) params.set("status", next.status.trim());
  if (next.sort_by !== "relevance") params.set("sort_by", next.sort_by);
  if (next.page > 1) params.set("page", String(next.page));

  const qs = params.toString();
  return qs ? `/${locale}/search?${qs}` : `/${locale}/search`;
}
