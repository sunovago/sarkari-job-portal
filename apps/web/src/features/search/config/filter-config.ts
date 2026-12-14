import type { SearchContentType } from "@sarkari/shared";
import type { SearchFilterState } from "@/features/search/lib/search-params";

export type FilterFieldKey = keyof SearchFilterState;

const FILTERS_BY_CONTENT_TYPE: Record<SearchContentType, FilterFieldKey[]> = {
  all: [
    "examination_category",
    "organization",
    "department",
    "state",
    "qualification",
    "year",
  ],
  jobs: [
    "qualification",
    "state",
    "department",
    "employment_type",
    "status",
    "organization",
  ],
  results: ["examination_category", "organization", "year", "status"],
  admit_cards: ["organization", "examination_category", "year", "status"],
  answer_keys: ["organization", "examination_category", "year", "status"],
};

export function getSupportedFiltersForType(type: SearchContentType): FilterFieldKey[] {
  return FILTERS_BY_CONTENT_TYPE[type] ?? FILTERS_BY_CONTENT_TYPE.all;
}
