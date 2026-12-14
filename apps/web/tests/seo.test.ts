import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import { buildSitemapEntries } from "@/app/sitemap";
import { apiClient } from "@/lib/api-client";
import {
  buildBreadcrumbSchema,
  buildLocalizedMetadata,
  buildWebPageSchema,
} from "@/lib/seo";

describe("Phase 10 Technical SEO", () => {
  it("builds localized metadata with canonical, hreflang, and robots", () => {
    const meta = buildLocalizedMetadata({
      locale: "hi",
      path: "/jobs/ssc-cgl-2026",
      title: "SSC CGL 2026",
      description: "Official notification details",
      brandName: "Sarkari Portal",
      ogType: "article",
    });

    expect(meta.alternates?.canonical).toBe("/hi/jobs/ssc-cgl-2026");
    expect(meta.alternates?.languages).toEqual({
      hi: "/hi/jobs/ssc-cgl-2026",
      en: "/en/jobs/ssc-cgl-2026",
      "x-default": "/hi/jobs/ssc-cgl-2026",
    });
    expect(meta.robots).toEqual({ index: true, follow: true });

    const noindexMeta = buildLocalizedMetadata({
      locale: "en",
      path: "/search",
      title: "Search",
      description: "Internal search",
      brandName: "Sarkari Portal",
      noindex: true,
    });
    expect(noindexMeta.robots).toEqual({ index: false, follow: true });
  });

  it("builds accurate BreadcrumbList and WebPage schemas without misleading JobPosting", () => {
    const breadcrumb = buildBreadcrumbSchema([
      { name: "Home", path: "/en" },
      { name: "Jobs", path: "/en/jobs" },
    ]);
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");
    expect(breadcrumb.itemListElement).toHaveLength(2);

    const webPage = buildWebPageSchema({
      name: "SSC CGL 2026",
      description: "Summary",
      path: "/en/jobs/ssc-cgl-2026",
      inLanguage: "en",
    });
    expect(webPage["@type"]).toBe("WebPage");
    expect(webPage.inLanguage).toBe("en");
  });

  it("generates production robots.txt allowing static assets and disallowing admin/search", () => {
    const cfg = robots();
    const rule = (Array.isArray(cfg.rules) ? cfg.rules[0] : cfg.rules)!;
    expect(rule).toBeDefined();
    expect(rule.allow).toContain("/_next/static/");
    expect(rule.disallow).toContain("/admin/");
    expect(rule.disallow).toContain("/hi/search");
    expect(cfg.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it("generates dynamic XML sitemap entries excluding noindex and search routes", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: {
        jobs: [
          {
            slug: "ssc-cgl-2026",
            updated_at: "2026-12-05T10:00:00Z",
            languages: ["hi", "en"],
            category_type: null,
          },
        ],
        results: [],
        admit_cards: [],
        answer_keys: [],
        categories: [
          {
            slug: "graduate",
            updated_at: "2026-12-05T10:00:00Z",
            languages: ["hi", "en"],
            category_type: "QUALIFICATION",
          },
        ],
        pages: [],
        noindex_routes: ["/hi/jobs/blocked-slug"],
      },
    });

    const entries = await buildSitemapEntries();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/hi/jobs/ssc-cgl-2026"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/en/jobs/ssc-cgl-2026"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/hi/qualification/graduate"))).toBe(true);
    expect(urls.some((u) => u.includes("/search"))).toBe(false);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });
});
