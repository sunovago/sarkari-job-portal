import type { Metadata } from "next";
import { env } from "@/config/env";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { apiClient } from "@/lib/api-client";

export interface PublicSeoOverride {
  route_pattern: string;
  title_hi: string | null;
  title_en: string | null;
  description_hi: string | null;
  description_en: string | null;
  canonical_url: string | null;
  og_image_url: string | null;
  noindex: boolean;
}

export interface LocalizedMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  brandName: string;
  ogType?: "website" | "article";
  ogImageUrl?: string | null;
  noindex?: boolean;
  nofollow?: boolean;
  availableLocales?: readonly Locale[];
  overrideCanonical?: string | null;
}

function normalizePath(path: string): string {
  if (!path || path === "/") return "";
  const trimmed = path.startsWith("/") ? path : `/${path}`;
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}

export function buildAbsoluteUrl(relativePath: string): string {
  const base = env.appUrl.replace(/\/$/, "");
  const clean = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  return `${base}${clean}`;
}

export function buildLocalizedMetadata({
  locale,
  path,
  title,
  description,
  brandName,
  ogType = "website",
  ogImageUrl,
  noindex = false,
  nofollow = false,
  availableLocales = SUPPORTED_LOCALES,
  overrideCanonical,
}: LocalizedMetadataInput): Metadata {
  const cleanPath = normalizePath(path);
  const canonicalPath = `/${locale}${cleanPath}`;
  const canonical = overrideCanonical || canonicalPath;

  const languages: Record<string, string> = {};
  for (const loc of availableLocales) {
    languages[loc] = `/${loc}${cleanPath}`;
  }
  if (availableLocales.includes(DEFAULT_LOCALE)) {
    languages["x-default"] = `/${DEFAULT_LOCALE}${cleanPath}`;
  }

  const validImage =
    ogImageUrl && (ogImageUrl.startsWith("http://") || ogImageUrl.startsWith("https://"))
      ? ogImageUrl
      : null;

  return {
    title,
    description,
    robots: {
      index: !noindex,
      follow: !nofollow,
    },
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: `${title} | ${brandName}`,
      description,
      url: buildAbsoluteUrl(canonicalPath),
      siteName: brandName,
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      type: ogType,
      ...(validImage ? { images: [{ url: validImage }] } : {}),
    },
    twitter: {
      card: validImage ? "summary_large_image" : "summary",
      title: `${title} | ${brandName}`,
      description,
      ...(validImage ? { images: [validImage] } : {}),
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export function buildWebPageSchema({
  name,
  description,
  path,
  inLanguage,
  datePublished,
  dateModified,
}: {
  name: string;
  description: string;
  path: string;
  inLanguage: Locale;
  datePublished?: string | null;
  dateModified?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url: buildAbsoluteUrl(path),
    inLanguage,
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

export async function fetchSeoOverride(routePattern: string): Promise<PublicSeoOverride | null> {
  try {
    const res = await apiClient.get<{ data: PublicSeoOverride | null }>(
      `/api/v1/seo/resolve?route_pattern=${encodeURIComponent(routePattern)}`,
      { timeoutMs: 2000 }
    );
    return res.data ?? null;
  } catch {
    return null;
  }
}
