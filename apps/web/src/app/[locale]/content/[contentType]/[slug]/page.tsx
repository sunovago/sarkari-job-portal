import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import type { Locale } from "@sarkari/shared";
import { env } from "@/config/env";
import { DynamicContentPage } from "@/features/dynamic-content/components/dynamic-content-page";
import { buildBreadcrumbSchema, buildLocalizedMetadata, buildWebPageSchema } from "@/lib/seo";
import { publicContentService } from "@/services/content.service";
import type { ContentTypeCode } from "@/types/content";

export const dynamic = "force-dynamic";

const ROUTE_TO_CONTENT_TYPE: Record<string, ContentTypeCode> = {
  recruitment: "recruitment",
  result: "result",
  results: "result",
  "admit-card": "admit_card",
  admit_card: "admit_card",
  "answer-key": "answer_key",
  answer_key: "answer_key",
  syllabus: "syllabus",
  admission: "admission",
  scholarship: "scholarship",
  "exam-notification": "exam_notification",
  exam_notification: "exam_notification",
  "general-information": "general_information",
  general_information: "general_information",
};

interface TypedContentPageProps {
  params: Promise<{ locale: string; contentType: string; slug: string }>;
}

export async function generateMetadata({ params }: TypedContentPageProps): Promise<Metadata> {
  const { locale: rawLocale, contentType: rawType, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "hi";
  const contentType = ROUTE_TO_CONTENT_TYPE[rawType];
  if (!contentType) {
    return buildLocalizedMetadata({
      locale,
      path: `/content/${rawType}/${slug}`,
      title: "Not Found",
      description: "",
      brandName: env.appName,
      noindex: true,
    });
  }

  const resolved = await publicContentService.resolveBySlug(slug, locale, contentType);
  if (!resolved?.content) {
    return buildLocalizedMetadata({
      locale,
      path: `/content/${rawType}/${slug}`,
      title: locale === "hi" ? "पृष्ठ उपलब्ध नहीं" : "Page Not Found",
      description: "",
      brandName: env.appName,
      noindex: true,
    });
  }

  const entry = resolved.content;
  return buildLocalizedMetadata({
    locale,
    path: `/content/${rawType}/${entry.slug}`,
    title: entry.seoTitle || entry.title,
    description: entry.seoDescription || entry.shortDescription || entry.title,
    brandName: env.appName,
    ogType: "article",
    availableLocales: entry.availableLanguages.length > 0 ? entry.availableLanguages : undefined,
  });
}

export default async function TypedDynamicContentPage({ params }: TypedContentPageProps) {
  const { locale: rawLocale, contentType: rawType, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "hi";
  const contentType = ROUTE_TO_CONTENT_TYPE[rawType];
  if (!contentType) {
    notFound();
  }

  const resolved = await publicContentService.resolveBySlug(slug, locale, contentType);
  if (!resolved) {
    notFound();
  }
  if (!resolved.resolved && resolved.redirectToSlug && resolved.redirectToSlug !== slug) {
    permanentRedirect(`/${locale}/content/${rawType}/${resolved.redirectToSlug}`);
  }
  if (!resolved.content) {
    notFound();
  }

  const entry = resolved.content;
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: locale === "hi" ? "होम" : "Home", path: `/${locale}` },
    { name: entry.title, path: `/${locale}/content/${rawType}/${entry.slug}` },
  ]);
  const webPageJsonLd = buildWebPageSchema({
    name: entry.seoTitle || entry.title,
    description: entry.seoDescription || entry.shortDescription || entry.title,
    path: `/${locale}/content/${rawType}/${entry.slug}`,
    inLanguage: locale,
    datePublished: entry.publishedAt,
    dateModified: entry.updatedAt,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbJsonLd, webPageJsonLd]) }}
      />
      <DynamicContentPage entry={entry} locale={locale} />
    </>
  );
}
