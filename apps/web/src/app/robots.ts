import type { MetadataRoute } from "next";
import { env } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = env.appUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/_next/static/", "/_next/image/"],
        disallow: ["/admin", "/admin/", "/api/", "/hi/search", "/en/search"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
