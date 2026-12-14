"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import type { Locale } from "@sarkari/shared";
import { AdminShell } from "@/features/admin/admin-shell";
import { DynamicSectionRenderer } from "@/features/dynamic-content/components/dynamic-section-renderer";
import { adminContentService } from "@/services/content.service";
import type { ContentEntryAdminDetail } from "@/types/content";

export default function AdminContentPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [entry, setEntry] = useState<ContentEntryAdminDetail | null>(null);
  const [locale, setLocale] = useState<Locale>("hi");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");

  useEffect(() => {
    void adminContentService.getContent(id).then(setEntry);
  }, [id]);

  const tr = entry?.translations.find((t) => t.language === locale) ?? entry?.translations[0];
  const widthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "max-w-5xl";

  return (
    <AdminShell
      title="Draft & Responsive Preview"
      description="Authenticated admin preview supporting Desktop, Tablet, Mobile, and HI/EN switching."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-border p-0.5">
            {(["hi", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  locale === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex rounded-md border border-border p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`rounded p-1.5 ${viewport === "desktop" ? "bg-muted" : ""}`}
              aria-label="Desktop preview"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("tablet")}
              className={`rounded p-1.5 ${viewport === "tablet" ? "bg-muted" : ""}`}
              aria-label="Tablet preview"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`rounded p-1.5 ${viewport === "mobile" ? "bg-muted" : ""}`}
              aria-label="Mobile preview"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
          <Link
            href={`/admin/content/${id}/edit`}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Back to Editor
          </Link>
        </div>
      }
    >
      {!entry ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading preview...</div>
      ) : (
        <div className={`mx-auto space-y-5 rounded-xl border border-border bg-background p-5 ${widthClass}`}>
          <div className="border-b border-border pb-4">
            <span className="rounded bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase text-primary">
              {entry.contentTypeCode} — {entry.publicationStatus}
            </span>
            <h1 className="mt-2 text-2xl font-bold">{tr?.title ?? entry.slug}</h1>
            {tr?.shortDescription ? (
              <p className="mt-1 text-sm text-muted-foreground">{tr.shortDescription}</p>
            ) : null}
          </div>

          {entry.sections
            .filter((s) => s.isEnabled)
            .map((sec, idx) => (
              <DynamicSectionRenderer
                key={sec.id ?? idx}
                locale={locale}
                section={{
                  id: sec.id ?? String(idx),
                  sectionKey: sec.sectionKey,
                  sectionType: sec.sectionType,
                  title: locale === "hi" ? sec.titleHi : sec.titleEn,
                  sortOrder: sec.sortOrder,
                  payload: locale === "hi" ? sec.payloadHi : sec.payloadEn,
                }}
              />
            ))}
        </div>
      )}
    </AdminShell>
  );
}
