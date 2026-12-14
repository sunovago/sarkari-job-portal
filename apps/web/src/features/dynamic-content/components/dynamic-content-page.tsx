import Link from "next/link";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Languages,
  MapPin,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import type { Locale } from "@sarkari/shared";
import { sanitizeExternalUrl } from "@/lib/url-safety";
import type { ContentEntryPublicDetail } from "@/types/content";
import { ContentActions } from "@/features/dynamic-content/components/content-actions";
import { DynamicSectionRenderer } from "@/features/dynamic-content/components/dynamic-section-renderer";

function buildEntryHref(locale: Locale, routePrefix: string, slug: string): string {
  return routePrefix ? `/${locale}/content/${routePrefix}/${slug}` : `/${locale}/${slug}`;
}

export function DynamicContentPage({
  entry,
  locale,
}: {
  entry: ContentEntryPublicDetail;
  locale: Locale;
}) {
  const altLocale: Locale = locale === "hi" ? "en" : "hi";
  const altHref = buildEntryHref(altLocale, entry.routePrefix, entry.slug);

  const metadataItems = [
    {
      label: locale === "hi" ? "विभाग" : "Department",
      value: entry.department,
      icon: Building2,
    },
    {
      label: locale === "hi" ? "संगठन" : "Organization",
      value: entry.organization ?? entry.recruitmentBoard,
      icon: Building2,
    },
    {
      label: locale === "hi" ? "विज्ञापन संख्या" : "Advertisement No.",
      value: entry.advertisementNumber ?? entry.notificationNumber,
      icon: FileText,
    },
    {
      label: locale === "hi" ? "कुल पद" : "Total Vacancies",
      value: entry.totalVacancies !== null ? String(entry.totalVacancies) : null,
      icon: Users,
      highlight: true,
    },
    {
      label: locale === "hi" ? "आवेदन अंतिम तिथि" : "Application Last Date",
      value: entry.applicationEndDate,
      icon: Calendar,
    },
    {
      label: locale === "hi" ? "परीक्षा तिथि" : "Exam Date",
      value: entry.examDate,
      icon: Calendar,
    },
    {
      label: locale === "hi" ? "स्थान" : "Location",
      value: entry.jobLocation,
      icon: MapPin,
    },
  ].filter((m) => m.value);

  const safeOfficialUrl =
    entry.officialSourceUrl && sanitizeExternalUrl(entry.officialSourceUrl)
      ? entry.officialSourceUrl
      : null;

  return (
    <article className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground print:hidden">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href={`/${locale}`} className="font-medium hover:text-primary hover:underline">
              {locale === "hi" ? "होम" : "Home"}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="capitalize text-muted-foreground">
            {entry.contentTypeCode.replace(/_/g, " ")}
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="line-clamp-1 font-semibold text-foreground">{entry.title}</li>
        </ol>
      </nav>

      {/* Hero Header Card */}
      <header className="overflow-hidden rounded-2xl border border-border border-t-4 border-t-primary bg-gradient-to-br from-primary/[0.06] via-card to-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {entry.contentTypeCode.replace(/_/g, " ")}
            </span>
            {entry.applicationStatus ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {entry.applicationStatus.replace(/_/g, " ")}
              </span>
            ) : null}
            {entry.lastVerifiedAt ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {locale === "hi" ? "आधिकारिक स्रोत से सत्यापित" : "Verified"}
              </span>
            ) : null}
          </div>

          {entry.availableLanguages.includes(altLocale) ? (
            <Link
              href={altHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary hover:text-primary print:hidden"
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              {altLocale === "hi" ? "हिन्दी में पढ़ें" : "Read in English"}
            </Link>
          ) : null}
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          {entry.title}
        </h1>

        {entry.shortDescription ? (
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {entry.shortDescription}
          </p>
        ) : null}

        {entry.isFallbackLanguage ? (
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-foreground">
            {locale === "hi"
              ? "इस सामग्री का हिन्दी अनुवाद अभी उपलब्ध नहीं है, इसलिए उपलब्ध भाषा में दिखाया जा रहा है।"
              : "Translation in the selected language is not yet available; displaying available version."}
          </div>
        ) : null}

        {/* Highlight Metadata Grid */}
        {metadataItems.length > 0 ? (
          <div
            aria-label={locale === "hi" ? "मुख्य विवरण" : "Key Details"}
            className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {metadataItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                    item.highlight
                      ? "border-primary/40 bg-primary/10"
                      : "border-border/80 bg-background/80"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      item.highlight
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {item.label}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-foreground">
                      {item.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          <ContentActions locale={locale} title={entry.title} />
          {safeOfficialUrl ? (
            <a
              href={safeOfficialUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 print:hidden"
            >
              {locale === "hi" ? "आधिकारिक वेबसाइट" : "Official Source"}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </header>

      {/* Main Two-Column Body + Sticky Sidebar */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0 space-y-5">
          {safeOfficialUrl ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-500/5 px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-foreground/90">
                <ShieldAlert className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  {locale === "hi"
                    ? "स्वतंत्र सूचना पोर्टल — आवेदन से पहले आधिकारिक वेबसाइट से पुष्टि करें।"
                    : "Independent Information Portal — Always verify details on the official portal."}
                </span>
              </div>
              <a
                href={safeOfficialUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-semibold text-primary hover:underline"
              >
                {safeOfficialUrl.replace(/^https?:\/\//, "")}
              </a>
            </div>
          ) : null}

          {entry.sections.map((section) => (
            <DynamicSectionRenderer key={section.id} section={section} locale={locale} />
          ))}
        </div>

        {/* Sticky Sidebar: Table of Contents + Related Updates */}
        <aside className="space-y-5 lg:sticky lg:top-20 print:hidden">
          {entry.sections.length > 0 ? (
            <nav
              aria-label={locale === "hi" ? "विषय सूची" : "Table of Contents"}
              className="rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="mb-3 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {locale === "hi" ? "इस पृष्ठ पर (Quick Jump)" : "On This Page"}
              </div>
              <ul className="space-y-1.5">
                {entry.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#section-${sec.sectionKey}`}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground/90 transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-bold text-muted-foreground">
                        {idx + 1}
                      </span>
                      <span className="line-clamp-1">{sec.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {entry.related.length > 0 ? (
            <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
              <h2 className="border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {locale === "hi" ? "संबंधित जानकारी" : "Related Updates"}
              </h2>
              <div className="space-y-2.5">
                {entry.related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={buildEntryHref(locale, rel.routePrefix, rel.slug)}
                    className="block rounded-lg border border-border/80 bg-muted/20 p-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                      {rel.contentTypeCode.replace(/_/g, " ")}
                    </span>
                    <span className="mt-1 block leading-snug">{rel.title}</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
