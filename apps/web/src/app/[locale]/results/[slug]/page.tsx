import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { ResultDetailView } from "@/features/results/components/result-detail-view";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { isValidSlug } from "@/lib/url-safety";
import { fetchResultBySlug } from "@/services/examinations.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  if (!isValidSlug(slug)) {
    return { title: dict.resultsModule.notFoundTitle, robots: { index: false, follow: false } };
  }

  const res = await fetchResultBySlug(slug, resolved);
  if (res.status !== "ok" || !res.data) {
    return {
      title: dict.resultsModule.notFoundTitle,
      description: dict.resultsModule.notFoundDescription,
      alternates: { canonical: `/${resolved}/results/${slug}` },
    };
  }

  const title = res.data.seoTitle || res.data.title;
  const description = res.data.seoDescription || res.data.shortDescription || dict.resultsModule.pageDescription;

  return {
    title,
    description,
    alternates: {
      canonical: `/${resolved}/results/${res.data.slug}`,
      languages: { hi: `/hi/results/${res.data.slug}`, en: `/en/results/${res.data.slug}` },
    },
    openGraph: {
      title: `${title} | ${dict.common.brandName}`,
      description,
      url: `${env.appUrl}/${resolved}/results/${res.data.slug}`,
      type: "article",
    },
  };
}

export default async function ResultDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale) || !isValidSlug(slug)) {
    notFound();
  }

  const dict = await getDictionary(locale);
  const res = await fetchResultBySlug(slug, locale);

  if (res.status === "not_found") {
    notFound();
  }

  if (res.status === "error") {
    return (
      <div className="container py-12">
        <ErrorState
          title={dict.examCommon.loadErrorTitle}
          description={dict.examCommon.loadErrorDesc}
          action={
            <Link href={`/${locale}/results`}>
              <Button variant="outline">{dict.resultsModule.backToList}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (res.status === "unavailable" || !res.data) {
    return (
      <div className="container space-y-6 py-12">
        <EmptyState
          title={dict.examCommon.serviceUnavailableTitle}
          description={dict.examCommon.serviceUnavailableDesc}
          icon={<Award className="h-5 w-5" aria-hidden="true" />}
        />
        <div className="flex justify-center">
          <Link href={`/${locale}/results`}>
            <Button variant="outline">{dict.resultsModule.backToList}</Button>
          </Link>
        </div>
      </div>
    );
  }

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
      {
        "@type": "ListItem",
        position: 3,
        name: res.data.title,
        item: `${env.appUrl}/${locale}/results/${res.data.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ResultDetailView result={res.data} locale={locale} dict={dict} />
    </>
  );
}
