import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { ExaminationListingShell } from "@/features/examinations/components/examination-listing-shell";
import type { ExamSortOptionValue } from "@/features/examinations/components/examination-sort-dropdown";
import { ResultList } from "@/features/results/components/result-list";
import { fetchResults } from "@/services/examinations.service";

type SearchParams = Record<string, string | string[] | undefined>;

function readParam(params: SearchParams, key: string): string {
  const val = params[key];
  return typeof val === "string" ? val : "";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return {
    title: dict.resultsModule.pageTitle,
    description: dict.resultsModule.pageDescription,
    alternates: {
      canonical: `/${resolved}/results`,
      languages: { hi: "/hi/results", en: "/en/results" },
    },
    openGraph: {
      title: `${dict.resultsModule.pageTitle} | ${dict.common.brandName}`,
      description: dict.resultsModule.pageDescription,
      url: `${env.appUrl}/${resolved}/results`,
      type: "website",
    },
  };
}

export default async function ResultsPage({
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

  const page = Math.max(1, Number.parseInt(readParam(sp, "page") || "1", 10) || 1);
  const search = readParam(sp, "search");
  const sortValue = (readParam(sp, "sort") || "published_newest") as ExamSortOptionValue;
  const filterValues = {
    category: readParam(sp, "category"),
    organization: readParam(sp, "organization"),
    year: readParam(sp, "year"),
    status: readParam(sp, "status"),
    type: readParam(sp, "type"),
  };

  const result = await fetchResults({
    page,
    limit: 12,
    search,
    ...filterValues,
    sort_by: sortValue === "title_asc" ? "title" : "published_at",
    sort_order: sortValue === "published_oldest" || sortValue === "title_asc" ? "asc" : "desc",
    language: locale,
  });

  const statusOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "DECLARED", label: dict.resultsModule.statuses.DECLARED },
    { value: "UPDATED", label: dict.resultsModule.statuses.UPDATED },
    { value: "REVISED", label: dict.resultsModule.statuses.REVISED },
    { value: "UPCOMING", label: dict.resultsModule.statuses.UPCOMING },
    { value: "ARCHIVED", label: dict.resultsModule.statuses.ARCHIVED },
  ];

  const typeOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "PRELIMINARY_RESULT", label: dict.resultsModule.types.PRELIMINARY_RESULT },
    { value: "MAINS_RESULT", label: dict.resultsModule.types.MAINS_RESULT },
    { value: "FINAL_RESULT", label: dict.resultsModule.types.FINAL_RESULT },
    { value: "MERIT_LIST", label: dict.resultsModule.types.MERIT_LIST },
    { value: "CUTOFF_MARKS", label: dict.resultsModule.types.CUTOFF_MARKS },
    { value: "SCORE_CARD", label: dict.resultsModule.types.SCORE_CARD },
  ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.resultsModule.pageTitle,
        item: `${env.appUrl}/${locale}/results`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ExaminationListingShell
        locale={locale}
        dict={dict}
        pageTitle={dict.resultsModule.pageTitle}
        pageDescription={dict.resultsModule.pageDescription}
        searchQuery={search}
        sortValue={sortValue}
        filterValues={filterValues}
        statusOptions={statusOptions}
        typeOptions={typeOptions}
        fetchStatus={result.status}
        total={result.data.total}
        currentPage={result.data.page}
        totalPages={result.data.totalPages}
      >
        <ResultList
          items={result.data.items}
          status={result.status}
          locale={locale}
          dict={dict}
          retryHref={`/${locale}/results`}
        />
      </ExaminationListingShell>
    </>
  );
}
