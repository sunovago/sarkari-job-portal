import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { apiClient } from "@/lib/api-client";

export const dynamic = "force-dynamic";

interface SitemapEntityEntry {
  slug: string;
  updated_at: string | null;
  languages: string[];
  category_type: string | null;
  route_prefix?: string | null;
}

interface SitemapFeedResponse {
  jobs: SitemapEntityEntry[];
  results: SitemapEntityEntry[];
  admit_cards: SitemapEntityEntry[];
  answer_keys: SitemapEntityEntry[];
  categories: SitemapEntityEntry[];
  pages: SitemapEntityEntry[];
  dynamic_content?: SitemapEntityEntry[];
  noindex_routes: string[];
}

const STATIC_PUBLIC_PATHS = [
  "",
  "/jobs",
  "/latest-jobs",
  "/results",
  "/admit-cards",
  "/answer-keys",
  "/qualification",
  "/state-jobs",
  "/departments",
  "/exams",
];

function categoryRoutePrefix(categoryType: string | null): string {
  switch (categoryType) {
    case "QUALIFICATION":
      return "/qualification";
    case "STATE":
      return "/state-jobs";
    case "DEPARTMENT":
      return "/departments";
    default:
      return "/exams";
  }
}

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.appUrl.replace(/\/$/, "");
  let feed: SitemapFeedResponse | null = null;
  try {
    const res = await apiClient.get<{ data: SitemapFeedResponse }>("/api/v1/seo/sitemap-feed", {
      timeoutMs: 3000,
    });
    feed = res.data;
  } catch {
    feed = null;
  }

  const noindexSet = new Set(feed?.noindex_routes ?? []);
  const entries: MetadataRoute.Sitemap = [];

  const pushLocalized = (
    relativePath: string,
    langs: readonly string[],
    lastModified?: string | null,
    priority = 0.7
  ) => {
    if (noindexSet.has(relativePath || "/")) return;
    const validLangs = langs.filter((l): l is Locale =>
      (SUPPORTED_LOCALES as readonly string[]).includes(l)
    );
    if (validLangs.length === 0) return;

    const alternatesLanguages: Record<string, string> = {};
    for (const loc of validLangs) {
      alternatesLanguages[loc] = `${baseUrl}/${loc}${relativePath}`;
    }

    for (const loc of validLangs) {
      const fullPath = `/${loc}${relativePath}`;
      if (noindexSet.has(fullPath)) continue;
      entries.push({
        url: `${baseUrl}${fullPath}`,
        ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
        changeFrequency: relativePath === "" ? "daily" : "weekly",
        priority,
        alternates: {
          languages: alternatesLanguages,
        },
      });
    }
  };

  for (const path of STATIC_PUBLIC_PATHS) {
    pushLocalized(path, SUPPORTED_LOCALES, undefined, path === "" ? 1.0 : 0.8);
  }

  if (feed) {
    for (const job of feed.jobs) {
      pushLocalized(`/jobs/${job.slug}`, job.languages, job.updated_at, 0.8);
    }
    for (const res of feed.results) {
      pushLocalized(`/results/${res.slug}`, res.languages, res.updated_at, 0.8);
    }
    for (const ac of feed.admit_cards) {
      pushLocalized(`/admit-cards/${ac.slug}`, ac.languages, ac.updated_at, 0.8);
    }
    for (const ak of feed.answer_keys) {
      pushLocalized(`/answer-keys/${ak.slug}`, ak.languages, ak.updated_at, 0.7);
    }
    for (const cat of feed.categories) {
      const prefix = categoryRoutePrefix(cat.category_type);
      pushLocalized(`${prefix}/${cat.slug}`, cat.languages, cat.updated_at, 0.6);
    }
    for (const page of feed.pages) {
      pushLocalized(`/${page.slug}`, page.languages, page.updated_at, 0.5);
    }
    for (const item of feed.dynamic_content ?? []) {
      const path = item.route_prefix ? `/content/${item.route_prefix}/${item.slug}` : `/${item.slug}`;
      pushLocalized(path, item.languages, item.updated_at, 0.8);
    }
  }

  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
