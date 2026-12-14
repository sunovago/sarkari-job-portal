import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JobSortBy } from "@sarkari/shared";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalizedMetadata, fetchSeoOverride } from "@/lib/seo";
import { JobsListingView } from "@/features/jobs/components/jobs-listing-view";
import { fetchJobs } from "@/services/jobs.service";

type SearchParams = Record<string, string | string[] | undefined>;

function readParam(params: SearchParams, key: string): string {
  const val = params[key];
  return typeof val === "string" ? val : "";
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);
  const sp = await searchParams;
  const filterKeys = Object.keys(sp).filter((k) => k !== "page" && Boolean(sp[k]));
  const pageNum = Math.max(1, Number.parseInt(readParam(sp, "page") || "1", 10) || 1);
  const override = await fetchSeoOverride("/jobs");

  const title =
    (resolved === "hi" ? override?.title_hi : override?.title_en) ||
    dict.jobsModule.allJobsPageTitle;
  const description =
    (resolved === "hi" ? override?.description_hi : override?.description_en) ||
    dict.jobsModule.allJobsPageDescription;

  return buildLocalizedMetadata({
    locale: resolved,
    path: "/jobs",
    title,
    description,
    brandName: dict.common.brandName,
    ogImageUrl: override?.og_image_url,
    noindex: Boolean(override?.noindex) || filterKeys.length > 0,
    nofollow: false,
    overrideCanonical:
      override?.canonical_url ||
      (pageNum > 1 && filterKeys.length === 0 ? `/${resolved}/jobs?page=${pageNum}` : undefined),
  });
}

export default async function AllJobsPage({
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
    sort_order: sortBy === "title" ? "asc" : "desc",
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
        name: dict.jobsModule.allJobsPageTitle,
        item: `${env.appUrl}/${locale}/jobs`,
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
        pageTitle={dict.jobsModule.allJobsPageTitle}
        pageDescription={dict.jobsModule.allJobsPageDescription}
        basePath={`/${locale}/jobs`}
        searchQuery={search}
        sortBy={sortBy}
        filterValues={filterValues}
        fetchStatus={result.status}
        data={result.data}
      />
    </>
  );
}
