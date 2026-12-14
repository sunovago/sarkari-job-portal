"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/features/admin/admin-shell";
import { adminService } from "@/services/admin/admin.service";
import type { DashboardSummary } from "@/types/admin";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((res) => {
        if (active) setSummary(res.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = summary
    ? [
        { label: "Total Jobs", value: summary.jobs_total, sub: `${summary.jobs_published} published · ${summary.jobs_in_review} in review`, href: "/admin/jobs" },
        { label: "Results", value: summary.results_total, sub: `${summary.results_published} published`, href: "/admin/results" },
        { label: "Admit Cards", value: summary.admit_cards_total, sub: `${summary.admit_cards_published} published`, href: "/admin/admit-cards" },
        { label: "Answer Keys", value: summary.answer_keys_total, sub: `${summary.answer_keys_published} published`, href: "/admin/answer-keys" },
        { label: "Categories", value: summary.categories_total, sub: "Taxonomies", href: "/admin/categories" },
        { label: "Organizations", value: summary.organizations_total, sub: `${summary.departments_total} departments`, href: "/admin/organizations" },
        { label: "Media Assets", value: summary.media_total, sub: "Uploaded files", href: "/admin/media" },
        { label: "Admin Users", value: summary.users_total, sub: `${summary.pages_total} CMS pages`, href: "/admin/users" },
      ]
    : [];

  return (
    <AdminShell title="Dashboard">
      {loading && <p className="text-sm text-slate-500">Loading live portal metrics...</p>}
      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {summary && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
              </Link>
            ))}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Recent Audit Activity</h2>
              <Link
                href="/admin/audit-logs"
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                View All Logs
              </Link>
            </div>

            {summary.recent_audit_logs.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No audit events recorded yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">Action</th>
                      <th className="py-2 pr-4">Entity</th>
                      <th className="py-2 pr-4">Actor</th>
                      <th className="py-2 pr-4">Summary</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {summary.recent_audit_logs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 pr-4 font-mono text-xs font-semibold">{log.action}</td>
                        <td className="py-2.5 pr-4 text-xs">{log.entity_type}</td>
                        <td className="py-2.5 pr-4 text-xs text-slate-600 dark:text-slate-300">
                          {log.actor_email ?? "system"}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-slate-600 dark:text-slate-300">
                          {log.summary ?? "—"}
                        </td>
                        <td className="py-2.5 text-xs text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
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
