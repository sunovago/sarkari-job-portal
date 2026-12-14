"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";
import type { AdminMenuResponse } from "@/types/admin";

export default function AdminMenusPage() {
  const { hasPermission } = useAdminAuth();
  const [menus, setMenus] = useState<AdminMenuResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("header_main");
  const name = "Main Header Navigation";
  const [labelHi, setLabelHi] = useState("");
  const [labelEn, setLabelEn] = useState("");
  const [href, setHref] = useState("");

  const loadMenus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.listMenus();
      setMenus(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menus.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMenus();
  }, [loadMenus]);

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const existing = menus.find((m) => m.code === code);
    const nextItems = [
      ...(existing?.items ?? []),
      {
        label_hi: labelHi.trim(),
        label_en: labelEn.trim(),
        href: href.trim(),
        sort_order: existing?.items.length ?? 0,
        is_active: true,
        open_in_new_tab: false,
      },
    ];
    try {
      await adminService.upsertMenu(code, existing?.name ?? name, nextItems);
      setLabelHi("");
      setLabelEn("");
      setHref("");
      await loadMenus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update menu.");
    }
  }

  return (
    <AdminShell title="Navigation Menus">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {hasPermission("cms:manage") && (
        <form
          onSubmit={handleAddItem}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-5"
        >
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="menu_code"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={labelHi}
            onChange={(e) => setLabelHi(e.target.value)}
            placeholder="लेबल (हिंदी)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={labelEn}
            onChange={(e) => setLabelEn(e.target.value)}
            placeholder="Label (English)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={href}
            onChange={(e) => setHref(e.target.value)}
            placeholder="/latest-jobs"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Add Menu Link
          </button>
        </form>
      )}
      {loading ? (
        <p className="text-sm text-slate-500">Loading menus...</p>
      ) : menus.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No menus configured yet.
        </div>
      ) : (
        <div className="space-y-4">
          {menus.map((menu) => (
            <div
              key={menu.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="text-sm font-semibold">
                {menu.name} <span className="font-mono text-xs text-slate-500">({menu.code})</span>
              </h2>
              <ul className="mt-2 space-y-1 text-sm">
                {menu.items.map((item, idx) => (
                  <li key={`${menu.id}-${idx}`} className="flex items-center justify-between py-1">
                    <span>
                      {item.label_en} / {item.label_hi}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{item.href}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
