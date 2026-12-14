import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { AnswerKeyList } from "@/features/answer-keys/components/answer-key-list";
import { ExaminationListingShell } from "@/features/examinations/components/examination-listing-shell";
import type { ExamSortOptionValue } from "@/features/examinations/components/examination-sort-dropdown";
import { fetchAnswerKeys } from "@/services/examinations.service";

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
    title: dict.answerKeysModule.pageTitle,
    description: dict.answerKeysModule.pageDescription,
    alternates: {
      canonical: `/${resolved}/answer-keys`,
      languages: { hi: "/hi/answer-keys", en: "/en/answer-keys" },
    },
    openGraph: {
      title: `${dict.answerKeysModule.pageTitle} | ${dict.common.brandName}`,
      description: dict.answerKeysModule.pageDescription,
      url: `${env.appUrl}/${resolved}/answer-keys`,
      type: "website",
    },
  };
}

export default async function AnswerKeysPage({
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

  const result = await fetchAnswerKeys({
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
    { value: "PROVISIONAL_RELEASED", label: dict.answerKeysModule.statuses.PROVISIONAL_RELEASED },
    { value: "OBJECTION_WINDOW_OPEN", label: dict.answerKeysModule.statuses.OBJECTION_WINDOW_OPEN },
    { value: "FINAL_RELEASED", label: dict.answerKeysModule.statuses.FINAL_RELEASED },
    { value: "UPCOMING", label: dict.answerKeysModule.statuses.UPCOMING },
    { value: "ARCHIVED", label: dict.answerKeysModule.statuses.ARCHIVED },
  ];

  const typeOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "PROVISIONAL", label: dict.answerKeysModule.types.PROVISIONAL },
    { value: "FINAL", label: dict.answerKeysModule.types.FINAL },
    { value: "MASTER_QUESTION_PAPER", label: dict.answerKeysModule.types.MASTER_QUESTION_PAPER },
    { value: "RESPONSE_SHEET", label: dict.answerKeysModule.types.RESPONSE_SHEET },
    { value: "REVISED", label: dict.answerKeysModule.types.REVISED },
  ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.answerKeysModule.pageTitle,
        item: `${env.appUrl}/${locale}/answer-keys`,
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
        pageTitle={dict.answerKeysModule.pageTitle}
        pageDescription={dict.answerKeysModule.pageDescription}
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
        <AnswerKeyList
          items={result.data.items}
          status={result.status}
          locale={locale}
          dict={dict}
          retryHref={`/${locale}/answer-keys`}
        />
      </ExaminationListingShell>
    </>
  );
}
