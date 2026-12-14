"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";

type TaxonomyKind = "categories" | "organizations" | "departments" | "recruitment-boards";

interface RowItem {
  id: string;
  slug: string;
  label: string;
  extra?: string;
  is_active: boolean;
}

const TITLES: Record<TaxonomyKind, string> = {
  categories: "Categories",
  organizations: "Organizations",
  departments: "Departments",
  "recruitment-boards": "Recruitment Boards",
};

export function TaxonomyCrudPage({ kind }: { kind: TaxonomyKind }) {
  const { hasPermission } = useAdminAuth();
  const [rows, setRows] = useState<RowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryType, setCategoryType] = useState("EXAM");
  const [saving, setSaving] = useState(false);

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (kind === "categories") {
        const res = await adminService.listCategories();
        setRows(
          res.data.map((c) => ({
            id: c.id,
            slug: c.slug,
            label: c.translations.find((t) => t.language === "en")?.name ?? c.slug,
            extra: c.category_type,
            is_active: c.is_active,
          }))
        );
      } else if (kind === "organizations") {
        const res = await adminService.listOrganizations();
        setRows(
          res.data.map((o) => ({
            id: o.id,
            slug: o.slug,
            label: o.name,
            extra: o.name_hi ?? o.short_name ?? undefined,
            is_active: o.is_active,
          }))
        );
      } else if (kind === "departments") {
        const res = await adminService.listDepartments();
        setRows(
          res.data.map((d) => ({
            id: d.id,
            slug: d.slug,
            label: d.name,
            extra: d.name_hi ?? undefined,
            is_active: d.is_active,
          }))
        );
      } else {
        const res = await adminService.listRecruitmentBoards();
        setRows(
          res.data.map((b) => ({
            id: b.id,
            slug: b.slug,
            label: b.name,
            extra: b.website_url ?? undefined,
            is_active: b.is_active,
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load taxonomy data.");
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (kind === "categories") {
        const translations = [{ language: "en", name: name.trim() }];
        if (nameHi.trim()) translations.push({ language: "hi", name: nameHi.trim() });
        await adminService.createCategory({
          slug: slug.trim(),
          category_type: categoryType,
          translations,
        });
      } else if (kind === "organizations") {
        await adminService.createOrganization({
          name: name.trim(),
          name_hi: nameHi.trim() || null,
          slug: slug.trim(),
        });
      } else if (kind === "departments") {
        await adminService.createDepartment({
          name: name.trim(),
          name_hi: nameHi.trim() || null,
          slug: slug.trim(),
        });
      } else {
        await adminService.createRecruitmentBoard({
          name: name.trim(),
          slug: slug.trim(),
        });
      }
      setName("");
      setNameHi("");
      setSlug("");
      await loadRows();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title={TITLES[kind]}>
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {hasPermission("taxonomies:manage") && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name (English)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          {kind !== "recruitment-boards" ? (
            <input
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              placeholder="नाम (हिंदी)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          ) : (
            <select
              disabled
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-950"
            >
              <option>Recruitment Board</option>
            </select>
          )}
          <div className="flex gap-2">
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {kind === "categories" && (
              <select
                value={categoryType}
                onChange={(e) => setCategoryType(e.target.value)}
                className="rounded-lg border border-slate-300 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="EXAM">EXAM</option>
                <option value="QUALIFICATION">QUALIFICATION</option>
                <option value="STATE">STATE</option>
                <option value="DEPARTMENT">DEPARTMENT</option>
              </select>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Add Item"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No records found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.label}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.slug}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {r.extra ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs">{r.is_active ? "Active" : "Inactive"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
