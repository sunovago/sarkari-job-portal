import {
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileDown,
  FileText,
  HelpCircle,
  IndianRupee,
  Info,
  Link2,
  ListChecks,
  ListOrdered,
  Users,
} from "lucide-react";
import type { Locale } from "@sarkari/shared";
import { sanitizeExternalUrl } from "@/lib/url-safety";
import type { ContentSectionPublic, SectionTypeCode } from "@/types/content";

function asStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.map((item) => String(item)) : [];
}

function asRecordArray(val: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(val)) return [];
  return val.filter(
    (item): item is Record<string, unknown> => typeof item === "object" && item !== null
  );
}

function getSectionIcon(sectionType: SectionTypeCode, sectionKey: string) {
  if (sectionKey.includes("fee") || sectionType === "fee_table") return IndianRupee;
  if (sectionKey.includes("date") || sectionType === "date_table") return Calendar;
  if (sectionKey.includes("vacancy") || sectionType === "vacancy_table") return Users;
  if (sectionKey.includes("qualification") || sectionType === "qualification_table") return Award;
  if (sectionType === "timeline") return ListChecks;
  if (sectionType === "important_links") return Link2;
  if (sectionType === "downloadable_file") return FileDown;
  if (sectionType === "faq") return HelpCircle;
  if (sectionType === "alert_notice") return AlertTriangle;
  if (sectionType === "ordered_list" || sectionType === "unordered_list") return ListOrdered;
  return FileText;
}

function DynamicTableBlock({
  columns,
  rows,
}: {
  columns: string[];
  rows: Array<Record<string, unknown> | string[]>;
}) {
  if (rows.length === 0) return null;
  const firstRow = rows[0];
  const derivedColumns =
    columns.length > 0
      ? columns
      : firstRow && !Array.isArray(firstRow)
        ? Object.keys(firstRow)
        : Array.isArray(firstRow)
          ? firstRow.map((_, idx) => `Column ${idx + 1}`)
          : [];

  return (
    <div className="overflow-x-auto rounded-lg border border-border/80 bg-background">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-primary/5 text-xs font-semibold uppercase tracking-wider text-foreground">
            {derivedColumns.map((col) => (
              <th key={col} className="border-b border-border px-4 py-3">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="transition-colors odd:bg-background even:bg-muted/20 hover:bg-primary/5"
            >
              {Array.isArray(row)
                ? row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 ${cIdx === 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}
                    >
                      {String(cell ?? "")}
                    </td>
                  ))
                : derivedColumns.map((col, cIdx) => (
                    <td
                      key={col}
                      className={`px-4 py-3 ${cIdx === 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}
                    >
                      {String(row[col] ?? "")}
                    </td>
                  ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DynamicSectionRenderer({
  section,
  locale,
}: {
  section: ContentSectionPublic;
  locale: Locale;
}) {
  const payload = section.payload ?? {};
  const sectionId = `section-${section.sectionKey}`;
  const SectionIcon = getSectionIcon(section.sectionType, section.sectionKey);

  const renderBody = () => {
    switch (section.sectionType) {
      case "rich_text":
      case "simple_text": {
        const text = typeof payload.text === "string" ? payload.text : "";
        const paragraphs = asStringArray(payload.paragraphs);
        const blocks = paragraphs.length > 0 ? paragraphs : text.split(/\n{2,}/).filter(Boolean);
        if (blocks.length === 0) return null;
        return (
          <div className="space-y-3 text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {blocks.map((p, idx) => (
              <p key={idx} className="text-foreground/90">
                {p}
              </p>
            ))}
          </div>
        );
      }

      case "ordered_list": {
        const items = asStringArray(payload.items);
        if (items.length === 0) return null;
        return (
          <ol className="space-y-2.5 text-sm leading-relaxed text-foreground sm:text-[15px]">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{item}</span>
              </li>
            ))}
          </ol>
        );
      }

      case "unordered_list": {
        const items = asStringArray(payload.items);
        if (items.length === 0) return null;
        return (
          <ul className="grid gap-2 text-sm leading-relaxed text-foreground sm:grid-cols-2 sm:text-[15px]">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-border/60 bg-muted/20 px-3.5 py-2.5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        );
      }

      case "table":
      case "date_table":
      case "fee_table":
      case "vacancy_table":
      case "qualification_table": {
        const columns = asStringArray(payload.columns);
        const rawRows = Array.isArray(payload.rows) ? payload.rows : [];
        const rows = rawRows.filter(
          (r): r is Record<string, unknown> | string[] =>
            Array.isArray(r) || (typeof r === "object" && r !== null)
        );
        return <DynamicTableBlock columns={columns} rows={rows} />;
      }

      case "timeline": {
        const steps = asRecordArray(payload.steps ?? payload.items);
        if (steps.length === 0) return null;
        return (
          <ol className="relative ml-3 space-y-4 border-l-2 border-primary/25 pl-6">
            {steps.map((step, idx) => (
              <li key={idx} className="relative rounded-lg border border-border/70 bg-muted/20 p-3.5">
                <span className="absolute -left-[35px] top-3.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary text-xs font-bold text-primary-foreground shadow-sm">
                  {idx + 1}
                </span>
                <div className="font-semibold text-foreground">
                  {String(step.title ?? step.name ?? step.stage ?? "")}
                </div>
                {step.date ? (
                  <div className="mt-0.5 text-xs font-medium text-primary">{String(step.date)}</div>
                ) : null}
                {step.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">{String(step.description)}</p>
                ) : null}
              </li>
            ))}
          </ol>
        );
      }

      case "important_links":
      case "downloadable_file": {
        const links = asRecordArray(payload.links ?? payload.items);
        const singleUrl = typeof payload.url === "string" ? payload.url : null;
        const normalized =
          links.length > 0
            ? links
            : singleUrl
              ? [{ label: String(payload.label ?? section.title), url: singleUrl }]
              : [];
        const safeLinks = normalized.filter(
          (l) => typeof l.url === "string" && sanitizeExternalUrl(l.url) !== null
        );
        if (safeLinks.length === 0) return null;
        const isFile = section.sectionType === "downloadable_file";
        return (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background">
            {safeLinks.map((link, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-muted/30"
              >
                <span className="font-semibold text-foreground">
                  {String(link.label ?? link.title ?? "Official Link")}
                </span>
                <a
                  href={String(link.url)}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  {isFile ? (
                    <>
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      {locale === "hi" ? "डाउनलोड करें" : "Download"}
                    </>
                  ) : (
                    <>
                      {locale === "hi" ? "यहां क्लिक करें" : "Click Here"}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </a>
              </div>
            ))}
          </div>
        );
      }

      case "faq": {
        const faqs = asRecordArray(payload.items ?? payload.faqs);
        if (faqs.length === 0) return null;
        return (
          <div className="space-y-2.5">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                className="group rounded-lg border border-border bg-background px-4 py-3.5 transition-colors open:border-primary/40 open:bg-primary/[0.02]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-foreground">
                  <span>{String(faq.question ?? faq.q ?? "")}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 border-t border-border/60 pt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {String(faq.answer ?? faq.a ?? "")}
                </p>
              </details>
            ))}
          </div>
        );
      }

      case "alert_notice": {
        const text = typeof payload.text === "string" ? payload.text : "";
        if (!text) return null;
        const variant = typeof payload.variant === "string" ? payload.variant : "info";
        const Icon =
          variant === "warning" ? AlertTriangle : variant === "success" ? CheckCircle2 : Info;
        return (
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="leading-relaxed">{text}</p>
          </div>
        );
      }

      case "custom_structured":
      default: {
        const entries = Object.entries(payload).filter(
          ([, v]) => v !== null && v !== undefined && String(v).trim().length > 0
        );
        if (entries.length === 0) return null;
        return (
          <dl className="grid gap-3 sm:grid-cols-2">
            {entries.map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-muted/20 p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {k.replace(/_/g, " ")}
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {typeof v === "object" ? JSON.stringify(v) : String(v)}
                </dd>
              </div>
            ))}
          </dl>
        );
      }
    }
  };

  const body = renderBody();
  if (!body) return null;

  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-heading`}
      className="scroll-mt-20 overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md print:border-0 print:shadow-none"
    >
      <div className="flex items-center gap-2.5 border-b border-border bg-muted/35 px-5 py-3.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <SectionIcon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2
          id={`${sectionId}-heading`}
          className="text-base font-bold tracking-tight text-foreground sm:text-lg"
        >
          {section.title}
        </h2>
      </div>
      <div className="p-5">{body}</div>
    </section>
  );
}
