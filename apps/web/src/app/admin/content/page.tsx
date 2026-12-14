"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminContentService, publicContentService } from "@/services/content.service";
import type {
  ContentDashboardStats,
  ContentEntryAdminListItem,
  ContentTypeCode,
  ContentTypeItem,
} from "@/types/content";

export default function AdminContentListPage() {
  const [stats, setStats] = useState<ContentDashboardStats | null>(null);
  const [items, setItems] = useState<ContentEntryAdminListItem[]>([]);
  const [types, setTypes] = useState<ContentTypeItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, list, t] = await Promise.all([
        adminContentService.getStats(),
        adminContentService.listContent({
          contentType: (typeFilter || undefined) as ContentTypeCode | undefined,
          publicationStatus: statusFilter || undefined,
          search: search.trim() || undefined,
        }),
        publicContentService.listContentTypes(),
      ]);
      setStats(s);
      setItems(list);
      setTypes(t);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleDuplicate(id: string) {
    await adminContentService.duplicateContent(id);
    await loadData();
  }

  async function handleDelete(id: string) {
    await adminContentService.deleteContent(id);
    await loadData();
  }

  return (
    <AdminShell
      title="Universal Dynamic Content"
      description="Manage recruitments, results, admit cards, answer keys, syllabi, admissions, and scholarships."
      actions={
        <Link
          href="/admin/content/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          New Content
        </Link>
      }
    >
      {stats ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Total", value: stats.total },
            { label: "Published", value: stats.published },
            { label: "Draft", value: stats.draft },
            { label: "In Review", value: stats.inReview },
            { label: "Scheduled", value: stats.scheduled },
            { label: "Archived", value: stats.archived },
          ].map((card) => (
            <div key={card.label} className="rounded-lg border border-border bg-card p-3.5">
              <div className="text-xs text-muted-foreground">{card.label}</div>
              <div className="mt-1 text-2xl font-bold">{card.value}</div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search slug or title..."
          className="min-w-[200px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Content Types</option>
          {types.map((t) => (
            <option key={t.code} value={t.code}>
              {t.nameEn}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="IN_REVIEW">IN_REVIEW</option>
          <option value="APPROVED">APPROVED</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="UNPUBLISHED">UNPUBLISHED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title / Slug</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No dynamic content entries found.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <div className="font-medium text-foreground">
                      {item.titleEn || item.titleHi || item.slug}
                    </div>
                    <div className="text-xs text-muted-foreground">/{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase">{item.contentTypeCode}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.publicationStatus} />
                  </td>
                  <td className="px-4 py-3 text-xs font-mono">v{item.version}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        href={`/admin/content/${item.id}/edit`}
                        className="rounded p-1.5 hover:bg-muted"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/admin/content/${item.id}/preview`}
                        className="rounded p-1.5 hover:bg-muted"
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(item.id)}
                        className="rounded p-1.5 hover:bg-muted"
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
