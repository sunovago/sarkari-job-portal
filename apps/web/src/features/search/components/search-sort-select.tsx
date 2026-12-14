"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { GlobalSearchSortBy } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Select } from "@/components/ui/select";
import { buildSearchUrl, type ParsedSearchState } from "@/features/search/lib/search-params";

interface SearchSortSelectProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
}

export function SearchSortSelect({ locale, dict, state }: SearchSortSelectProps) {
  const selectId = React.useId();
  const router = useRouter();

  const options = [
    { value: "relevance", label: dict.searchModule.sortOptions.relevance },
    { value: "published_newest", label: dict.searchModule.sortOptions.published_newest },
    { value: "published_oldest", label: dict.searchModule.sortOptions.published_oldest },
    { value: "title", label: dict.searchModule.sortOptions.title },
  ];

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const sortBy = event.target.value as GlobalSearchSortBy;
    router.push(buildSearchUrl(locale, state, { sort_by: sortBy }, { resetPage: true }));
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={selectId}
        className="shrink-0 text-xs font-medium text-muted-foreground sm:text-sm"
      >
        {dict.searchModule.sortLabel}:
      </label>
      <Select
        id={selectId}
        value={state.sort_by}
        onChange={handleChange}
        options={options}
        className="w-44 sm:w-52"
      />
    </div>
  );
}
