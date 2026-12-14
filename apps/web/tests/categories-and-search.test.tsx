import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GlobalSearchResponse } from "@sarkari/shared";
import { CategoryCard } from "@/features/categories/components/category-card";
import { CategoryLandingView } from "@/features/categories/components/category-landing-view";
import {
  getCategoriesByType,
  getCategoryByTypeAndSlug,
  getCategoryRoutePath,
  getChildCategories,
  getRelatedCategories,
} from "@/features/categories/data/category-registry";
import { GlobalSearchInput } from "@/features/search/components/global-search-input";
import { SearchContentTabs } from "@/features/search/components/search-content-tabs";
import { SearchFilterChips } from "@/features/search/components/search-filter-chips";
import { MobileSearchFilterDrawer } from "@/features/search/components/search-filter-panel";
import { SearchResultsView } from "@/features/search/components/search-results-view";
import { SearchSortSelect } from "@/features/search/components/search-sort-select";
import { getSupportedFiltersForType } from "@/features/search/config/filter-config";
import {
  buildSearchUrl,
  MAX_SEARCH_QUERY_LENGTH,
  parseSearchState,
} from "@/features/search/lib/search-params";
import { getDictionary } from "@/i18n/get-dictionary";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/search",
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(""),
}));

describe("Phase 5 Category system", () => {
  it("resolves qualification, state, department, exam, and employment categories", () => {
    expect(getCategoriesByType("QUALIFICATION").length).toBeGreaterThanOrEqual(11);
    expect(getCategoriesByType("STATE").length).toBeGreaterThanOrEqual(10);
    expect(getCategoriesByType("DEPARTMENT").length).toBeGreaterThanOrEqual(9);
    expect(getCategoriesByType("EXAMINATION").length).toBeGreaterThanOrEqual(8);
    expect(getCategoriesByType("EMPLOYMENT_TYPE").length).toBeGreaterThanOrEqual(4);

    const grad = getCategoryByTypeAndSlug("QUALIFICATION", "graduate");
    expect(grad).toBeDefined();
    expect(getChildCategories(grad!.id).length).toBeGreaterThanOrEqual(2);
    expect(getRelatedCategories(grad!, 3).length).toBe(3);

    const up = getCategoryByTypeAndSlug("STATE", "uttar-pradesh");
    expect(up).toBeDefined();
    expect(getCategoryRoutePath("hi", up!)).toBe("/hi/state-jobs/uttar-pradesh");
  });

  it("renders CategoryCard and CategoryLandingView in Hindi and English", async () => {
    const hi = await getDictionary("hi");
    const en = await getDictionary("en");
    const ssc = getCategoryByTypeAndSlug("EXAMINATION", "ssc")!;

    const { rerender } = render(<CategoryCard category={ssc} locale="hi" dict={hi} />);
    expect(screen.getByText(ssc.localizedName.hi)).toBeInTheDocument();

    const eng = getCategoryByTypeAndSlug("QUALIFICATION", "engineering")!;
    rerender(
      <CategoryLandingView
        locale="en"
        dict={en}
        category={eng}
        parentSectionLabel={en.categoriesModule.qualificationPageTitle}
        parentSectionHref="/en/qualification"
        content={{
          categorySlug: eng.slug,
          jobs: [],
          results: [],
          admitCards: [],
          answerKeys: [],
        }}
      />
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Engineering");
    expect(
      screen.getByText(new RegExp(en.categoriesModule.parentCategoryLabel))
    ).toBeInTheDocument();
    expect(screen.getByText(en.categoriesModule.categoryEmptyContentTitle)).toBeInTheDocument();
  });
});

describe("Phase 5 URL state & filter configuration", () => {
  it("parses valid query params, rejects invalid ones, and resets page on filter change", () => {
    const parsed = parseSearchState({
      q: "a".repeat(200),
      type: "invalid_type",
      year: "abc",
      page: "-5",
      sort_by: "unknown",
      qualification: "graduate",
    });

    expect(parsed.q.length).toBe(MAX_SEARCH_QUERY_LENGTH);
    expect(parsed.type).toBe("all");
    expect(parsed.year).toBe("");
    expect(parsed.page).toBe(1);
    expect(parsed.sort_by).toBe("relevance");
    expect(parsed.qualification).toBe("graduate");

    const nextUrl = buildSearchUrl("hi", { ...parsed, page: 4 }, { state: "bihar" }, { resetPage: true });
    expect(nextUrl).toContain("/hi/search?");
    expect(nextUrl).toContain("state=bihar");
    expect(nextUrl).not.toContain("page=4");
  });

  it("returns content-type-specific filter fields", () => {
    expect(getSupportedFiltersForType("jobs")).toContain("employment_type");
    expect(getSupportedFiltersForType("results")).not.toContain("employment_type");
    expect(getSupportedFiltersForType("admit_cards")).toContain("year");
    expect(getSupportedFiltersForType("answer_keys")).toContain("status");
  });
});

describe("Phase 5 Global Search UI", () => {
  it("renders SearchFilterChips, SearchContentTabs, SearchSortSelect, and GlobalSearchInput", async () => {
    const dict = await getDictionary("en");
    const state = parseSearchState({
      q: "police",
      type: "jobs",
      qualification: "graduate",
      state: "uttar-pradesh",
    });

    pushMock.mockClear();

    render(
      <>
        <GlobalSearchInput locale="en" dict={dict} state={state} />
        <SearchContentTabs locale="en" dict={dict} state={state} />
        <SearchFilterChips locale="en" dict={dict} state={state} />
        <SearchSortSelect locale="en" dict={dict} state={state} />
        <MobileSearchFilterDrawer locale="en" dict={dict} state={state} />
      </>
    );

    expect(screen.getByText(dict.searchModule.clearAllFilters)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dict.searchModule.tabs.jobs })).toHaveAttribute(
      "aria-current",
      "page"
    );

    fireEvent.change(screen.getByLabelText(`${dict.searchModule.sortLabel}:`), {
      target: { value: "published_newest" },
    });
    expect(pushMock).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.openFilters }));
    expect(screen.getByRole("dialog", { name: dict.searchModule.filtersTitle })).toBeInTheDocument();
  });

  it("reuses P3/P4 cards in SearchResultsView and handles unavailable/error states", async () => {
    const dict = await getDictionary("en");
    const state = parseSearchState({ q: "ssc" });
    const data: GlobalSearchResponse = {
      query: "ssc",
      total: 1,
      page: 1,
      limit: 12,
      totalPages: 1,
      jobs: [
        {
          id: "j1",
          slug: "ssc-test-2026",
          title: "SSC Test Recruitment",
          department: "SSC",
          organization: "SSC",
          recruitmentBoard: null,
          category: "SSC",
          qualification: "Graduate",
          location: "All India",
          employmentType: "PERMANENT",
          totalVacancies: 50,
          applicationStartDate: null,
          applicationEndDate: null,
          lastUpdated: null,
          publishedAt: null,
          status: "APPLICATION_OPEN",
          shortDescription: null,
          language: "en",
        },
      ],
      results: [],
      admitCards: [],
      answerKeys: [],
    };

    const { rerender } = render(
      <SearchResultsView locale="en" dict={dict} state={state} status="ok" data={data} />
    );
    expect(screen.getByText("SSC Test Recruitment")).toBeInTheDocument();

    rerender(
      <SearchResultsView
        locale="en"
        dict={dict}
        state={state}
        status="unavailable"
        data={{ ...data, jobs: [], total: 0 }}
      />
    );
    expect(screen.getByText(dict.searchModule.unavailableTitle)).toBeInTheDocument();

    rerender(
      <SearchResultsView
        locale="en"
        dict={dict}
        state={state}
        status="error"
        data={{ ...data, jobs: [], total: 0 }}
      />
    );
    expect(screen.getByText(dict.searchModule.errorTitle)).toBeInTheDocument();
  });
});
