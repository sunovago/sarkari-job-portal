"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { adminAdsService } from "@/services/ads.service";
import type { AdAnalyticsReport } from "@/types/ads";

export default function AdminAdAnalyticsPage() {
  const [report, setReport] = useState<AdAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminAdsService.getAnalytics({
        start_at: startAt ? new Date(startAt).toISOString() : undefined,
        end_at: endAt ? new Date(endAt).toISOString() : undefined,
      });
      setReport(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ad analytics.");
    } finally {
      setLoading(false);
    }
  }, [startAt, endAt]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  return (
    <AdminShell title="Advertisement Analytics">
      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">From Date</label>
          <input
            type="date"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">To Date</label>
          <input
            type="date"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <p className="text-xs text-slate-500">
          Metrics reflect deduplicated, consent-compliant recorded events only.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-slate-500">Loading analytics...</p>}

      {report && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Requests</p>
              <p className="mt-1 text-2xl font-bold">{report.requests}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Impressions</p>
              <p className="mt-1 text-2xl font-bold">{report.impressions}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Clicks</p>
              <p className="mt-1 text-2xl font-bold">{report.clicks}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">CTR</p>
              <p className="mt-1 text-2xl font-bold">{report.ctr_percent}%</p>
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold">Campaign Performance</h2>
            {report.by_campaign.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No campaign events recorded yet.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">Campaign</th>
                      <th className="py-2 pr-4">Requests</th>
                      <th className="py-2 pr-4">Impressions</th>
                      <th className="py-2 pr-4">Clicks</th>
                      <th className="py-2">CTR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.by_campaign.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-4 font-medium">{row.name}</td>
                        <td className="py-2 pr-4">{row.requests}</td>
                        <td className="py-2 pr-4">{row.impressions}</td>
                        <td className="py-2 pr-4">{row.clicks}</td>
                        <td className="py-2">{row.ctr_percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold">Placement Performance</h2>
            {report.by_placement.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No placement events recorded yet.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">Placement</th>
                      <th className="py-2 pr-4">Requests</th>
                      <th className="py-2 pr-4">Impressions</th>
                      <th className="py-2 pr-4">Clicks</th>
                      <th className="py-2">CTR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.by_placement.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-4 font-medium">{row.name}</td>
                        <td className="py-2 pr-4">{row.requests}</td>
                        <td className="py-2 pr-4">{row.impressions}</td>
                        <td className="py-2 pr-4">{row.clicks}</td>
                        <td className="py-2">{row.ctr_percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
