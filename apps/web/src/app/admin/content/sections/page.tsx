"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { adminContentService } from "@/services/content.service";
import type { ContentSectionPresetItem } from "@/types/content";

export default function AdminSectionPresetsPage() {
  const [presets, setPresets] = useState<ContentSectionPresetItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void adminContentService
      .listSectionPresets()
      .then(setPresets)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell
      title="Section Presets"
      description="Reusable bilingual section blocks that editors can insert into any dynamic page."
    >
      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading presets...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((preset) => (
            <div key={preset.id} className="space-y-2 rounded-xl border border-border bg-card p-4">
              <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-mono">
                {preset.sectionType}
              </span>
              <h2 className="font-semibold text-foreground">{preset.titleEn}</h2>
              <div className="text-xs text-muted-foreground">{preset.titleHi}</div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
