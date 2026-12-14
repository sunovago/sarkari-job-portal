"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";
import type { SystemSettingItem } from "@/types/admin";

export default function AdminSettingsPage() {
  const { hasPermission } = useAdminAuth();
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState("");
  const [valueText, setValueText] = useState("{}");
  const [description, setDescription] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.listSettings();
      setSettings(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const parsed = JSON.parse(valueText);
      await adminService.upsertSetting(key.trim(), parsed, description.trim() || undefined, false);
      setKey("");
      setValueText("{}");
      setDescription("");
      await loadSettings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON or save error.");
    }
  }

  return (
    <AdminShell title="System Settings">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {hasPermission("settings:manage") && (
        <form
          onSubmit={handleSave}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
        >
          <input
            required
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="setting_key"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={valueText}
            onChange={(e) => setValueText(e.target.value)}
            placeholder='{"enabled": true}'
            className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Setting
          </button>
        </form>
      )}
      {loading ? (
        <p className="text-sm text-slate-500">Loading settings...</p>
      ) : settings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No system settings defined yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Key</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {settings.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono text-xs">{s.key}</td>
                  <td className="px-4 py-3 font-mono text-xs">{JSON.stringify(s.value_json)}</td>
                  <td className="px-4 py-3 text-xs">{s.description ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
