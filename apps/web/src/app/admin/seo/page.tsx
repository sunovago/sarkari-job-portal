"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";
import type { AdminSeoItem } from "@/types/admin";

export default function AdminSeoPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<AdminSeoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [routePattern, setRoutePattern] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [titleEn, setTitleEn] = useState("");

  const loadSeo = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.listSeo();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load SEO settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSeo();
  }, [loadSeo]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await adminService.upsertSeo({
        route_pattern: routePattern.trim(),
        title_hi: titleHi.trim() || null,
        title_en: titleEn.trim() || null,
      });
      setRoutePattern("");
      setTitleHi("");
      setTitleEn("");
      await loadSeo();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save SEO rule.");
    }
  }

  return (
    <AdminShell title="SEO Settings">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {hasPermission("cms:manage") && (
        <form
          onSubmit={handleSave}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
        >
          <input
            required
            value={routePattern}
            onChange={(e) => setRoutePattern(e.target.value)}
            placeholder="/latest-jobs"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            value={titleHi}
            onChange={(e) => setTitleHi(e.target.value)}
            placeholder="SEO Title (HI)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="SEO Title (EN)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save SEO Rule
          </button>
        </form>
      )}
      {loading ? (
        <p className="text-sm text-slate-500">Loading SEO rules...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No SEO rules configured yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Route Pattern</th>
                <th className="px-4 py-3">Title (HI)</th>
                <th className="px-4 py-3">Title (EN)</th>
                <th className="px-4 py-3">Robots</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono text-xs">{s.route_pattern}</td>
                  <td className="px-4 py-3 text-xs">{s.title_hi ?? "—"}</td>
                  <td className="px-4 py-3 text-xs">{s.title_en ?? "—"}</td>
                  <td className="px-4 py-3 text-xs">{s.noindex ? "noindex" : "index, follow"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
