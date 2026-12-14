"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { adminContentService } from "@/services/content.service";
import type { ContentTemplateItem } from "@/types/content";

export default function AdminContentTemplatesPage() {
  const [templates, setTemplates] = useState<ContentTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void adminContentService
      .listTemplates()
      .then(setTemplates)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell
      title="Content Templates"
      description="Reusable starting structures for Police, SSC, Railway, Banking, Teaching, Defence, Results, Admit Cards, Answer Keys, and Admissions."
    >
      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading templates...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <div key={tpl.id} className="space-y-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="rounded bg-primary/10 px-2 py-0.5 text-[11px] font-semibold uppercase text-primary">
                  {tpl.contentTypeCode}
                </span>
                {tpl.isSystem ? (
                  <span className="text-[11px] text-muted-foreground">System</span>
                ) : null}
              </div>
              <h2 className="font-semibold text-foreground">{tpl.nameEn}</h2>
              <div className="text-xs text-muted-foreground">{tpl.nameHi}</div>
              <div className="pt-2 text-xs text-muted-foreground">
                Default sections: {tpl.defaultSections.length}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
