import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  buildBreadcrumbSchema,
  buildLocalizedMetadata,
  buildWebPageSchema,
} from "@/lib/seo";
import { isValidJobSlug } from "@/lib/url-safety";
import { JobDetailView } from "@/features/jobs/components/job-detail-view";
import { fetchJobBySlug, fetchRelatedJobs } from "@/services/jobs.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  if (!isValidJobSlug(slug)) {
    return {
      title: dict.jobsModule.detail.notFoundTitle,
      robots: { index: false, follow: false },
    };
  }

  const res = await fetchJobBySlug(slug, resolved);
  if (res.status !== "ok" || !res.data) {
    return buildLocalizedMetadata({
      locale: resolved,
      path: `/jobs/${slug}`,
      title: dict.jobsModule.detail.notFoundTitle,
      description: dict.jobsModule.detail.notFoundDescription,
      brandName: dict.common.brandName,
      noindex: true,
      nofollow: true,
    });
  }

  const job = res.data;
  const title = job.seoTitle || job.title;
  const description =
    job.seoDescription || job.shortDescription || dict.jobsModule.allJobsPageDescription;

  return buildLocalizedMetadata({
    locale: resolved,
    path: `/jobs/${job.slug}`,
    title,
    description,
    brandName: dict.common.brandName,
    ogType: "article",
  });
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale) || !isValidJobSlug(slug)) {
    notFound();
  }

  const dict = await getDictionary(locale);
  const [detailResult, relatedResult] = await Promise.all([
    fetchJobBySlug(slug, locale),
    fetchRelatedJobs(slug, locale, 4),
  ]);

  if (detailResult.status === "not_found") {
    notFound();
  }

  if (detailResult.status === "error") {
    return (
      <div className="container py-12">
        <ErrorState
          title={dict.jobsModule.errorState.title}
          description={dict.jobsModule.errorState.description}
          action={
            <Link href={`/${locale}/jobs`}>
              <Button variant="outline">{dict.jobsModule.detail.backToJobs}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (detailResult.status === "unavailable" || !detailResult.data) {
    return (
      <div className="container space-y-6 py-12">
        <EmptyState
          title={dict.jobsModule.unavailableState.title}
          description={dict.jobsModule.unavailableState.description}
          icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
        />
        <div className="flex justify-center">
          <Link href={`/${locale}/jobs`}>
            <Button variant="outline">{dict.jobsModule.detail.backToJobs}</Button>
          </Link>
        </div>
      </div>
    );
  }

  const job = detailResult.data;

  const breadcrumbLd = buildBreadcrumbSchema([
    { name: dict.common.home, path: `/${locale}` },
    { name: dict.jobsModule.allJobsPageTitle, path: `/${locale}/jobs` },
    { name: job.title, path: `/${locale}/jobs/${job.slug}` },
  ]);

  const webPageLd = buildWebPageSchema({
    name: job.title,
    description: job.shortDescription || dict.jobsModule.allJobsPageDescription,
    path: `/${locale}/jobs/${job.slug}`,
    inLanguage: locale,
    datePublished: job.publishedAt,
    dateModified: job.lastUpdated,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <JobDetailView
        job={job}
        relatedJobs={relatedResult.items}
        locale={locale}
        dict={dict}
      />
    </>
  );
}
