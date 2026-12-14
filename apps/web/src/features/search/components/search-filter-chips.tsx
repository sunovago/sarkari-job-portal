import Link from "next/link";
import { X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import {
  buildSearchUrl,
  EMPTY_FILTERS,
  type ParsedSearchState,
} from "@/features/search/lib/search-params";
import type { FilterFieldKey } from "@/features/search/config/filter-config";

interface SearchFilterChipsProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
}

export function SearchFilterChips({ locale, dict, state }: SearchFilterChipsProps) {
  const filterLabels: Record<FilterFieldKey, string> = {
    qualification: dict.jobsModule.filterLabels.qualification,
    state: dict.jobsModule.filterLabels.state,
    department: dict.jobsModule.filterLabels.department,
    organization: dict.examCommon.filterLabels.organization,
    examination_category: dict.examCommon.filterLabels.category,
    employment_type: dict.jobsModule.filterLabels.employmentType,
    year: dict.examCommon.filterLabels.year,
    status: dict.examCommon.filterLabels.status,
  };

  const activeEntries = (Object.keys(EMPTY_FILTERS) as FilterFieldKey[])
    .map((key) => ({ key, label: filterLabels[key], value: state[key] }))
    .filter((entry) => Boolean(entry.value));

  if (activeEntries.length === 0) {
    return null;
  }

  const clearAllHref = buildSearchUrl(locale, state, EMPTY_FILTERS, { resetPage: true });

  return (
    <div
      aria-label={dict.searchModule.activeFiltersLabel}
      className="flex flex-wrap items-center gap-2"
    >
      {activeEntries.map((entry) => {
        const removeHref = buildSearchUrl(
          locale,
          state,
          { [entry.key]: "" },
          { resetPage: true }
        );
        return (
          <Link
            key={entry.key}
            href={removeHref}
            aria-label={`${dict.searchModule.removeFilter}: ${entry.label} ${entry.value}`}
            className="inline-flex items-center gap-1.5 rounded-full border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:border-destructive hover:text-destructive"
          >
            <span>
              {entry.label}: <strong>{entry.value}</strong>
            </span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        );
      })}

      <Link
        href={clearAllHref}
        className="text-xs font-semibold text-primary hover:underline"
      >
        {dict.searchModule.clearAllFilters}
      </Link>
    </div>
  );
}
