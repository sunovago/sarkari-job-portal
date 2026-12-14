import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { AdmitCardList } from "@/features/admit-cards/components/admit-card-list";
import { ExaminationListingShell } from "@/features/examinations/components/examination-listing-shell";
import type { ExamSortOptionValue } from "@/features/examinations/components/examination-sort-dropdown";
import { fetchAdmitCards } from "@/services/examinations.service";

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
    title: dict.admitCardsModule.pageTitle,
    description: dict.admitCardsModule.pageDescription,
    alternates: {
      canonical: `/${resolved}/admit-cards`,
      languages: { hi: "/hi/admit-cards", en: "/en/admit-cards" },
    },
    openGraph: {
      title: `${dict.admitCardsModule.pageTitle} | ${dict.common.brandName}`,
      description: dict.admitCardsModule.pageDescription,
      url: `${env.appUrl}/${resolved}/admit-cards`,
      type: "website",
    },
  };
}

export default async function AdmitCardsPage({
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
    type: "",
  };

  const result = await fetchAdmitCards({
    page,
    limit: 12,
    search,
    category: filterValues.category,
    organization: filterValues.organization,
    year: filterValues.year,
    status: filterValues.status,
    sort_by: sortValue === "title_asc" ? "title" : "published_at",
    sort_order: sortValue === "published_oldest" || sortValue === "title_asc" ? "asc" : "desc",
    language: locale,
  });

  const statusOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "RELEASED", label: dict.admitCardsModule.statuses.RELEASED },
    { value: "DOWNLOAD_AVAILABLE", label: dict.admitCardsModule.statuses.DOWNLOAD_AVAILABLE },
    { value: "UPCOMING", label: dict.admitCardsModule.statuses.UPCOMING },
    { value: "EXAM_COMPLETED", label: dict.admitCardsModule.statuses.EXAM_COMPLETED },
    { value: "ARCHIVED", label: dict.admitCardsModule.statuses.ARCHIVED },
  ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.admitCardsModule.pageTitle,
        item: `${env.appUrl}/${locale}/admit-cards`,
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
        pageTitle={dict.admitCardsModule.pageTitle}
        pageDescription={dict.admitCardsModule.pageDescription}
        searchQuery={search}
        sortValue={sortValue}
        filterValues={filterValues}
        statusOptions={statusOptions}
        fetchStatus={result.status}
        total={result.data.total}
        currentPage={result.data.page}
        totalPages={result.data.totalPages}
      >
        <AdmitCardList
          items={result.data.items}
          status={result.status}
          locale={locale}
          dict={dict}
          retryHref={`/${locale}/admit-cards`}
        />
      </ExaminationListingShell>
    </>
  );
}
