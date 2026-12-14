import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JobSortBy } from "@sarkari/shared";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { JobsListingView } from "@/features/jobs/components/jobs-listing-view";
import { fetchJobs } from "@/services/jobs.service";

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
    title: dict.jobsModule.latestPageTitle,
    description: dict.jobsModule.latestPageDescription,
    alternates: {
      canonical: `/${resolved}/latest-jobs`,
      languages: {
        hi: "/hi/latest-jobs",
        en: "/en/latest-jobs",
      },
    },
    openGraph: {
      title: `${dict.jobsModule.latestPageTitle} | ${dict.common.brandName}`,
      description: dict.jobsModule.latestPageDescription,
      url: `${env.appUrl}/${resolved}/latest-jobs`,
      type: "website",
    },
  };
}

export default async function LatestJobsPage({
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
  const sortBy = (readParam(sp, "sort_by") || "last_updated") as JobSortBy;
  const filterValues = {
    category: readParam(sp, "category"),
    qualification: readParam(sp, "qualification"),
    state: readParam(sp, "state"),
    department: readParam(sp, "department"),
    employment_type: readParam(sp, "employment_type"),
    status: readParam(sp, "status"),
  };

  const result = await fetchJobs({
    page,
    limit: 12,
    search,
    ...filterValues,
    sort_by: sortBy,
    sort_order: "desc",
    language: locale,
  });

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: dict.common.home,
        item: `${env.appUrl}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.jobsModule.latestPageTitle,
        item: `${env.appUrl}/${locale}/latest-jobs`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <JobsListingView
        locale={locale}
        dict={dict}
        pageTitle={dict.jobsModule.latestPageTitle}
        pageDescription={dict.jobsModule.latestPageDescription}
        basePath={`/${locale}/latest-jobs`}
        searchQuery={search}
        sortBy={sortBy}
        filterValues={filterValues}
        fetchStatus={result.status}
        data={result.data}
      />
    </>
  );
}
