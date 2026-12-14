"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminAdsService } from "@/services/ads.service";
import type { AdPageType, AdPlacementItem, AdPosition } from "@/types/ads";

export default function AdminAdPlacementsPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<AdPlacementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [placementKey, setPlacementKey] = useState("");
  const [name, setName] = useState("");
  const [pageType, setPageType] = useState<AdPageType>("HOMEPAGE");
  const [position, setPosition] = useState<AdPosition>("HEADER");
  const [isEnabled, setIsEnabled] = useState(false);

  const loadPlacements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminAdsService.listPlacements();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load placements.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlacements();
  }, [loadPlacements]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await adminAdsService.createPlacement({
        placement_key: placementKey.trim(),
        name: name.trim(),
        page_type: pageType,
        position,
        is_enabled: isEnabled,
        device_targeting: ["DESKTOP", "TABLET", "MOBILE"],
      });
      setPlacementKey("");
      setName("");
      await loadPlacements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create placement.");
    }
  }

  async function handleToggle(p: AdPlacementItem) {
    setError(null);
    try {
      await adminAdsService.updatePlacement(p.id, {
        placement_key: p.placement_key,
        name: p.name,
        page_type: p.page_type,
        position: p.position,
        device_targeting: p.device_targeting,
        ad_format: p.ad_format,
        is_enabled: !p.is_enabled,
        priority: p.priority,
        is_responsive: p.is_responsive,
        fallback_behavior: p.fallback_behavior,
        adsense_slot_id: p.adsense_slot_id,
      });
      await loadPlacements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle placement.");
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await adminAdsService.deletePlacement(id);
      await loadPlacements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete placement.");
    }
  }

  return (
    <AdminShell title="Ad Placements">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {hasPermission("ads.manage_placements") && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-6"
        >
          <input
            required
            value={placementKey}
            onChange={(e) => setPlacementKey(e.target.value)}
            placeholder="home_header"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Placement Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={pageType}
            onChange={(e) => setPageType(e.target.value as AdPageType)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="ALL">ALL</option>
            <option value="HOMEPAGE">HOMEPAGE</option>
            <option value="JOB_LISTING">JOB_LISTING</option>
            <option value="JOB_DETAIL">JOB_DETAIL</option>
            <option value="RESULTS">RESULTS</option>
            <option value="RESULT_DETAIL">RESULT_DETAIL</option>
            <option value="ADMIT_CARDS">ADMIT_CARDS</option>
            <option value="ANSWER_KEYS">ANSWER_KEYS</option>
            <option value="CATEGORY">CATEGORY</option>
            <option value="SEARCH">SEARCH</option>
            <option value="CMS_PAGE">CMS_PAGE</option>
          </select>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value as AdPosition)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="HEADER">HEADER</option>
            <option value="BELOW_HEADER">BELOW_HEADER</option>
            <option value="ABOVE_CONTENT">ABOVE_CONTENT</option>
            <option value="IN_CONTENT">IN_CONTENT</option>
            <option value="BETWEEN_CONTENT">BETWEEN_CONTENT</option>
            <option value="SIDEBAR_TOP">SIDEBAR_TOP</option>
            <option value="SIDEBAR_MIDDLE">SIDEBAR_MIDDLE</option>
            <option value="SIDEBAR_BOTTOM">SIDEBAR_BOTTOM</option>
            <option value="BELOW_CONTENT">BELOW_CONTENT</option>
            <option value="FOOTER">FOOTER</option>
          </select>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
            />
            <span>Enabled</span>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create Placement
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading placements...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No ad placements configured yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Key / Name</th>
                <th className="px-4 py-3">Page / Position</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="font-mono text-xs text-slate-500">{p.placement_key}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.page_type} · {p.position}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.is_enabled ? "Enabled" : "Disabled"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {hasPermission("ads.manage_placements") && (
                        <button
                          type="button"
                          onClick={() => void handleToggle(p)}
                          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          {p.is_enabled ? "Disable" : "Enable"}
                        </button>
                      )}
                      {hasPermission("ads.delete") && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(p.id)}
                          className="inline-flex items-center gap-1 rounded border border-rose-300 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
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
