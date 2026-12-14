import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import type { Locale } from "@sarkari/shared";
import { env } from "@/config/env";
import { DynamicContentPage } from "@/features/dynamic-content/components/dynamic-content-page";
import { buildBreadcrumbSchema, buildLocalizedMetadata, buildWebPageSchema } from "@/lib/seo";
import { publicContentService } from "@/services/content.service";

export const dynamic = "force-dynamic";

interface DynamicSlugPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: DynamicSlugPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "hi";
  const resolved = await publicContentService.resolveBySlug(slug, locale);

  if (!resolved?.content) {
    return buildLocalizedMetadata({
      locale,
      path: `/${slug}`,
      title: locale === "hi" ? "पृष्ठ उपलब्ध नहीं" : "Page Not Found",
      description: "",
      brandName: env.appName,
      noindex: true,
    });
  }

  const entry = resolved.content;
  return buildLocalizedMetadata({
    locale,
    path: `/${entry.slug}`,
    title: entry.seoTitle || entry.title,
    description: entry.seoDescription || entry.shortDescription || entry.title,
    brandName: env.appName,
    ogType: "article",
    availableLocales: entry.availableLanguages.length > 0 ? entry.availableLanguages : undefined,
  });
}

export default async function UniversalDynamicSlugPage({ params }: DynamicSlugPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "hi";

  const resolved = await publicContentService.resolveBySlug(slug, locale);
  if (!resolved) {
    notFound();
  }
  if (!resolved.resolved && resolved.redirectToSlug && resolved.redirectToSlug !== slug) {
    permanentRedirect(`/${locale}/${resolved.redirectToSlug}`);
  }
  if (!resolved.content) {
    notFound();
  }

  const entry = resolved.content;
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: locale === "hi" ? "होम" : "Home", path: `/${locale}` },
    { name: entry.title, path: `/${locale}/${entry.slug}` },
  ]);
  const webPageJsonLd = buildWebPageSchema({
    name: entry.seoTitle || entry.title,
    description: entry.seoDescription || entry.shortDescription || entry.title,
    path: `/${locale}/${entry.slug}`,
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
