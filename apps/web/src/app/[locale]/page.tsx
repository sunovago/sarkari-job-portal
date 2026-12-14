import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  AdmitCardSummary,
  AnswerKeySummary,
  JobStatus,
  JobSummary,
  RecruitmentStatus,
  ResultSummary,
} from "@sarkari/shared";
import { ResponsiveAdSlot } from "@/components/ads/ad-slot";
import { AdmitCardsSection } from "@/features/home/components/admit-cards-section";
import { AnswerKeysSection } from "@/features/home/components/answer-keys-section";
import { HeroSearchSection } from "@/features/home/components/hero-search-section";
import { HomeSidebar } from "@/features/home/components/home-sidebar";
import { ImportantInfoSection } from "@/features/home/components/important-info-section";
import { LatestJobsSection } from "@/features/home/components/latest-jobs-section";
import { LatestResultsSection } from "@/features/home/components/latest-results-section";
import { PopularCategoriesSection } from "@/features/home/components/popular-categories-section";
import { QuickNavigationSection } from "@/features/home/components/quick-navigation-section";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  fetchAdmitCards,
  fetchAnswerKeys,
  fetchResults,
} from "@/services/examinations.service";
import { fetchJobs } from "@/services/jobs.service";

export const dynamic = "force-dynamic";

function mapRecruitmentStatus(status: JobStatus): RecruitmentStatus {
  switch (status) {
    case "APPLICATION_OPEN":
      return "active";
    case "UPCOMING":
      return "upcoming";
    default:
      return "closed";
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolvedLocale);

  return {
    title: dict.seo.homeTitle,
    description: dict.seo.homeDescription,
    alternates: {
      canonical: `/${resolvedLocale}`,
      languages: {
        hi: "/hi",
        en: "/en",
      },
    },
    openGraph: {
      title: `${dict.seo.homeTitle} | ${dict.common.brandName}`,
      description: dict.seo.homeDescription,
      url: `${env.appUrl}/${resolvedLocale}`,
      siteName: dict.common.brandName,
      locale: resolvedLocale === "hi" ? "hi_IN" : "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `${dict.seo.homeTitle} | ${dict.common.brandName}`,
      description: dict.seo.homeDescription,
    },
  };
}

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const [dict, jobsRes, resultsRes, admitCardsRes, answerKeysRes] = await Promise.all([
    getDictionary(locale),
    fetchJobs({ limit: 6, language: locale }),
    fetchResults({ limit: 6, language: locale }),
    fetchAdmitCards({ limit: 6, language: locale }),
    fetchAnswerKeys({ limit: 6, language: locale }),
  ]);

  const latestJobs: JobSummary[] = jobsRes.data.items.map((job) => ({
    id: job.id,
    slug: job.slug,
    title: job.title,
    department: job.department ?? job.organization ?? job.recruitmentBoard ?? "",
    vacancyCount: job.totalVacancies,
    applicationStartDate: job.applicationStartDate,
    lastDate: job.applicationEndDate,
    publishedAt: job.publishedAt ?? job.lastUpdated ?? "",
    status: mapRecruitmentStatus(job.status),
    href: `/${locale}/jobs/${job.slug}`,
  }));

  const latestResults: ResultSummary[] = resultsRes.data.items.map((res) => ({
    id: res.id,
    slug: res.slug,
    examName: res.title,
    department: res.organization ?? res.recruitmentBoard ?? "",
    publishedAt: res.publishedAt ?? res.lastUpdated ?? "",
    status:
      res.resultStatus === "UPDATED"
        ? "updated"
        : res.resultStatus === "REVISED"
          ? "revised"
          : "declared",
    href: `/${locale}/results/${res.slug}`,
  }));

  const latestAdmitCards: AdmitCardSummary[] = admitCardsRes.data.items.map((ac) => ({
    id: ac.id,
    slug: ac.slug,
    examName: ac.title,
    issuingAuthority: ac.organization ?? ac.recruitmentBoard ?? "",
    examDate: ac.examinationDate,
    publishedAt: ac.releaseDate ?? "",
    downloadHref: `/${locale}/admit-cards/${ac.slug}`,
  }));

  const latestAnswerKeys: AnswerKeySummary[] = answerKeysRes.data.items.map((ak) => ({
    id: ak.id,
    slug: ak.slug,
    examName: ak.title,
    answerKeyType: ak.answerKeyType === "FINAL" ? "final" : "provisional",
    publishedAt: ak.publishedAt ?? "",
    officialHref: `/${locale}/answer-keys/${ak.slug}`,
  }));

  const organizationLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.common.brandName,
    url: `${env.appUrl}/${locale}`,
    inLanguage: locale,
    description: dict.seo.homeDescription,
    publisher: {
      "@type": "Organization",
      name: dict.common.brandName,
      description: dict.footer.aboutText,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
      />

      <div className="container pt-4">
        <ResponsiveAdSlot
          pageType="HOMEPAGE"
          position="HEADER"
          locale={locale}
          fallbackLabel={dict.common.advertisementSlot}
        />
      </div>

      <HeroSearchSection locale={locale} dict={dict} />

      <div className="container space-y-10 py-8 sm:py-10">
        <QuickNavigationSection locale={locale} dict={dict} />

        <ResponsiveAdSlot
          pageType="HOMEPAGE"
          position="IN_CONTENT"
          locale={locale}
          fallbackLabel={dict.common.advertisementSlot}
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0 space-y-12">
            <LatestJobsSection jobs={latestJobs} dict={dict} />
            <LatestResultsSection results={latestResults} dict={dict} />
            <AdmitCardsSection admitCards={latestAdmitCards} dict={dict} />
            <AnswerKeysSection answerKeys={latestAnswerKeys} dict={dict} />
            <PopularCategoriesSection locale={locale} dict={dict} />
            <ImportantInfoSection notices={[]} dict={dict} />
          </div>

          <HomeSidebar locale={locale} dict={dict} />
        </div>
      </div>
    </>
  );
}
