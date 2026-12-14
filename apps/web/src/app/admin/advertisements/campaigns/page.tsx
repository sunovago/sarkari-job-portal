"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminAdsService } from "@/services/ads.service";
import type { AdCampaignItem } from "@/types/ads";

export default function AdminAdCampaignsPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<AdCampaignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminAdsService.listCampaigns();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  async function handleToggle(id: string) {
    try {
      await adminAdsService.toggleCampaign(id);
      await loadCampaigns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle campaign.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await adminAdsService.deleteCampaign(id);
      await loadCampaigns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete campaign.");
    }
  }

  return (
    <AdminShell title="Ad Campaigns">
      <div className="mb-4 flex justify-end">
        {hasPermission("ads.create") && (
          <Link
            href="/admin/advertisements/campaigns/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>New Campaign</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading campaigns...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No advertisement campaigns found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Campaign / Advertiser</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.advertiser_name}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.campaign_type}</td>
                  <td className="px-4 py-3 text-xs">{c.priority}</td>
                  <td className="px-4 py-3 text-xs">{c.is_active ? "Active" : "Inactive"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {hasPermission("ads.update") && (
                        <Link
                          href={`/admin/advertisements/campaigns/${c.id}/edit`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          Edit
                        </Link>
                      )}
                      {hasPermission("ads.publish") && (
                        <button
                          type="button"
                          onClick={() => void handleToggle(c.id)}
                          className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        >
                          {c.is_active ? "Pause" : "Activate"}
                        </button>
                      )}
                      {hasPermission("ads.delete") && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(c.id)}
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
