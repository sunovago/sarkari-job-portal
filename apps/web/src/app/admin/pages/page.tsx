"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminService } from "@/services/admin/admin.service";
import type { AdminPageItem } from "@/types/admin";

export default function AdminPagesPage() {
  const { hasPermission } = useAdminAuth();
  const [pages, setPages] = useState<AdminPageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [status, setStatus] = useState("DRAFT");

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listPages();
      setPages(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load CMS pages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await adminService.createPage({
        slug: slug.trim(),
        title_hi: titleHi.trim(),
        title_en: titleEn.trim(),
        publication_status: status,
      });
      setSlug("");
      setTitleHi("");
      setTitleEn("");
      await loadPages();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save CMS page.");
    }
  }

  return (
    <AdminShell title="CMS Pages">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {hasPermission("cms:manage") && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-5"
        >
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="about-us"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={titleHi}
            onChange={(e) => setTitleHi(e.target.value)}
            placeholder="शीर्षक (हिंदी)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Title (English)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create Page
          </button>
        </form>
      )}
      {loading ? (
        <p className="text-sm text-slate-500">Loading pages...</p>
      ) : pages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No CMS pages found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Title (HI)</th>
                <th className="px-4 py-3">Title (EN)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pages.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.slug}</td>
                  <td className="px-4 py-3">{p.title_hi}</td>
                  <td className="px-4 py-3">{p.title_en}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.publication_status} />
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
