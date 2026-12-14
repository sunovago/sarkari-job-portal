"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminService } from "@/services/admin/admin.service";
import type { AdminJobItem, WorkflowAction } from "@/types/admin";

const WORKFLOW_BUTTONS: Record<string, Array<{ action: WorkflowAction; label: string; perm: string }>> = {
  DRAFT: [{ action: "submit_review", label: "Submit Review", perm: "jobs:update" }],
  IN_REVIEW: [
    { action: "approve", label: "Approve", perm: "jobs:review" },
    { action: "request_changes", label: "Request Changes", perm: "jobs:review" },
  ],
  CHANGES_REQUESTED: [{ action: "submit_review", label: "Resubmit", perm: "jobs:update" }],
  APPROVED: [{ action: "publish", label: "Publish", perm: "jobs:publish" }],
  PUBLISHED: [{ action: "unpublish", label: "Unpublish", perm: "jobs:publish" }],
  UNPUBLISHED: [
    { action: "publish", label: "Republish", perm: "jobs:publish" },
    { action: "archive", label: "Archive", perm: "jobs:publish" },
  ],
};

export default function AdminJobsPage() {
  const { hasPermission } = useAdminAuth();
  const [jobs, setJobs] = useState<AdminJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listJobs({ include_deleted: includeDeleted });
      setJobs(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [includeDeleted]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  async function handleWorkflow(id: string, action: WorkflowAction) {
    try {
      await adminService.transitionJob(id, action);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Workflow update failed.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await adminService.deleteJob(id);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  async function handleRestore(id: string) {
    try {
      await adminService.restoreJob(id);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Restore failed.");
    }
  }

  return (
    <AdminShell title="Jobs Management">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => setIncludeDeleted(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Show soft-deleted jobs</span>
        </label>

        {hasPermission("jobs:create") && (
          <Link
            href="/admin/jobs/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>New Job</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No job records found in PostgreSQL.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Title / Slug</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Workflow</th>
                <th className="px-4 py-3">Vacancies</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {jobs.map((job) => {
                const title =
                  job.translations.find((t) => t.language === "en")?.title ??
                  job.translations[0]?.title ??
                  job.slug;
                const actions = WORKFLOW_BUTTONS[job.publication_status] ?? [];
                return (
                  <tr key={job.id} className={job.deleted_at ? "opacity-60" : ""}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{title}</div>
                      <div className="font-mono text-xs text-slate-500">{job.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">{job.category_code}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={job.publication_status} />
                    </td>
                    <td className="px-4 py-3 text-xs">{job.total_vacancies ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {hasPermission("jobs:update") && !job.deleted_at && (
                          <Link
                            href={`/admin/jobs/${job.id}/edit`}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            Edit
                          </Link>
                        )}
                        {!job.deleted_at &&
                          actions
                            .filter((a) => hasPermission(a.perm))
                            .map((a) => (
                              <button
                                key={a.action}
                                type="button"
                                onClick={() => void handleWorkflow(job.id, a.action)}
                                className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                              >
                                {a.label}
                              </button>
                            ))}
                        {hasPermission("jobs:delete") &&
                          (job.deleted_at ? (
                            <button
                              type="button"
                              onClick={() => void handleRestore(job.id)}
                              className="inline-flex items-center gap-1 rounded border border-emerald-300 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleDelete(job.id)}
                              className="inline-flex items-center gap-1 rounded border border-rose-300 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
