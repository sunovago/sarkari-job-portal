"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminService } from "@/services/admin/admin.service";
import type {
  AdminAdmitCardItem,
  AdminAnswerKeyItem,
  AdminResultItem,
  WorkflowAction,
} from "@/types/admin";

type ExamKind = "results" | "admit-cards" | "answer-keys";
type ExamRecord = AdminResultItem | AdminAdmitCardItem | AdminAnswerKeyItem;

const CONFIG: Record<
  ExamKind,
  {
    title: string;
    permPrefix: string;
    load: () => Promise<{ data: ExamRecord[] }>;
    create: (payload: Record<string, unknown>) => Promise<unknown>;
    transition: (id: string, action: WorkflowAction) => Promise<unknown>;
  }
> = {
  results: {
    title: "Results Management",
    permPrefix: "results",
    load: () => adminService.listResults(),
    create: (p) => adminService.createResult(p),
    transition: (id, action) => adminService.transitionResult(id, action),
  },
  "admit-cards": {
    title: "Admit Cards Management",
    permPrefix: "admit_cards",
    load: () => adminService.listAdmitCards(),
    create: (p) => adminService.createAdmitCard(p),
    transition: (id, action) => adminService.transitionAdmitCard(id, action),
  },
  "answer-keys": {
    title: "Answer Keys Management",
    permPrefix: "answer_keys",
    load: () => adminService.listAnswerKeys(),
    create: (p) => adminService.createAnswerKey(p),
    transition: (id, action) => adminService.transitionAnswerKey(id, action),
  },
};

export function ExamCrudPage({ kind }: { kind: ExamKind }) {
  const cfg = CONFIG[kind];
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<ExamRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState("");
  const [examName, setExamName] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await cfg.load();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load records.");
    } finally {
      setLoading(false);
    }
  }, [cfg]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const translations = [];
      if (titleHi.trim()) translations.push({ language: "hi", title: titleHi.trim() });
      if (titleEn.trim()) translations.push({ language: "en", title: titleEn.trim() });
      if (translations.length === 0) {
        setError("Enter at least one Hindi or English title.");
        setSaving(false);
        return;
      }
      await cfg.create({
        slug: slug.trim(),
        examination_name: examName.trim(),
        official_website_url: officialUrl.trim() || null,
        translations,
      });
      setSlug("");
      setExamName("");
      setTitleHi("");
      setTitleEn("");
      setOfficialUrl("");
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create record.");
    } finally {
      setSaving(false);
    }
  }

  async function handleWorkflow(id: string, action: WorkflowAction) {
    try {
      await cfg.transition(id, action);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Workflow transition failed.");
    }
  }

  return (
    <AdminShell title={cfg.title}>
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {hasPermission(`${cfg.permPrefix}:create`) && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-5"
        >
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="slug-2026"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            placeholder="Examination Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            value={titleHi}
            onChange={(e) => setTitleHi(e.target.value)}
            placeholder="शीर्षक (हिंदी)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Title (English)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Creating..." : "Create Draft"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading records...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No records found in PostgreSQL.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Examination / Slug</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Workflow</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.examination_name}</div>
                    <div className="font-mono text-xs text-slate-500">{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{item.category_code}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.publication_status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {item.publication_status === "DRAFT" &&
                        hasPermission(`${cfg.permPrefix}:update`) && (
                          <button
                            type="button"
                            onClick={() => void handleWorkflow(item.id, "submit_review")}
                            className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                          >
                            Submit Review
                          </button>
                        )}
                      {item.publication_status === "IN_REVIEW" &&
                        hasPermission(`${cfg.permPrefix}:review`) && (
                          <button
                            type="button"
                            onClick={() => void handleWorkflow(item.id, "approve")}
                            className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                          >
                            Approve
                          </button>
                        )}
                      {item.publication_status === "APPROVED" &&
                        hasPermission(`${cfg.permPrefix}:publish`) && (
                          <button
                            type="button"
                            onClick={() => void handleWorkflow(item.id, "publish")}
                            className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          >
                            Publish
                          </button>
                        )}
                      {item.publication_status === "PUBLISHED" &&
                        hasPermission(`${cfg.permPrefix}:publish`) && (
                          <button
                            type="button"
                            onClick={() => void handleWorkflow(item.id, "unpublish")}
                            className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Unpublish
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
