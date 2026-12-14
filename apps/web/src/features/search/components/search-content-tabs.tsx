import Link from "next/link";
import type { SearchContentType } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import {
  buildSearchUrl,
  EMPTY_FILTERS,
  type ParsedSearchState,
} from "@/features/search/lib/search-params";

interface SearchContentTabsProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
}

const TAB_ORDER: SearchContentType[] = ["all", "jobs", "results", "admit_cards", "answer_keys"];

export function SearchContentTabs({ locale, dict, state }: SearchContentTabsProps) {
  return (
    <nav aria-label={dict.searchModule.pageTitle} className="overflow-x-auto border-b">
      <ul className="flex min-w-max items-center gap-1 pb-2">
        {TAB_ORDER.map((tab) => {
          const isActive = state.type === tab;
          const href = buildSearchUrl(
            locale,
            { ...state, ...EMPTY_FILTERS, q: state.q, sort_by: state.sort_by },
            { type: tab },
            { resetPage: true }
          );

          return (
            <li key={tab}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {dict.searchModule.tabs[tab]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
