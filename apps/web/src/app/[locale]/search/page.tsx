import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalizedMetadata } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ExaminationPagination } from "@/features/examinations/components/examination-pagination";
import { GlobalSearchInput } from "@/features/search/components/global-search-input";
import { SearchContentTabs } from "@/features/search/components/search-content-tabs";
import { SearchFilterChips } from "@/features/search/components/search-filter-chips";
import {
  MobileSearchFilterDrawer,
  SearchFilterSidebar,
} from "@/features/search/components/search-filter-panel";
import { SearchResultsView } from "@/features/search/components/search-results-view";
import { SearchSortSelect } from "@/features/search/components/search-sort-select";
import { parseSearchState } from "@/features/search/lib/search-params";
import { fetchGlobalSearch } from "@/services/categories.service";

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return buildLocalizedMetadata({
    locale: resolved,
    path: "/search",
    title: dict.searchModule.pageTitle,
    description: dict.searchModule.pageDescription,
    brandName: dict.common.brandName,
    noindex: true,
    nofollow: false,
  });
}

export default async function GlobalSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const sp = await searchParams;
  const dict = await getDictionary(locale);
  const state = parseSearchState(sp);

  const searchResult = await fetchGlobalSearch({
    ...state,
    limit: 12,
    language: locale,
  });

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.searchModule.pageTitle,
        item: `${env.appUrl}/${locale}/search`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <div className="container space-y-6 py-8 sm:py-10">
        <div className="space-y-3 border-b pb-5">
          <Breadcrumb
            ariaLabel={dict.common.breadcrumbLabel}
            items={[
              { label: dict.common.home, href: `/${locale}` },
              { label: dict.searchModule.pageTitle },
            ]}
          />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {dict.searchModule.pageTitle}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.searchModule.pageDescription}
              </p>
            </div>
            {searchResult.status === "ok" ? (
              <p className="text-sm font-medium text-muted-foreground">
                {dict.jobsModule.totalResultsLabel}:{" "}
                <strong className="text-foreground">{searchResult.data.total}</strong>
              </p>
            ) : null}
          </div>
        </div>

        <GlobalSearchInput locale={locale} dict={dict} state={state} />

        <SearchContentTabs locale={locale} dict={dict} state={state} />

        <SearchFilterChips locale={locale} dict={dict} state={state} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <MobileSearchFilterDrawer locale={locale} dict={dict} state={state} />
          <SearchSortSelect locale={locale} dict={dict} state={state} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <SearchFilterSidebar locale={locale} dict={dict} state={state} />

          <div className="min-w-0 space-y-6">
            <SearchResultsView
              locale={locale}
              dict={dict}
              state={state}
              status={searchResult.status}
              data={searchResult.data}
            />

            <ExaminationPagination
              currentPage={searchResult.data.page}
              totalPages={searchResult.data.totalPages}
              dict={dict}
            />
          </div>
        </div>
      </div>
    </>
  );
}
