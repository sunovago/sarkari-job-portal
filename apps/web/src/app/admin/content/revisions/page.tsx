"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminContentService } from "@/services/content.service";
import type { ContentRevisionItem } from "@/types/content";

function RevisionsContent() {
  const searchParams = useSearchParams();
  const entryId = searchParams.get("id") ?? "";
  const [revisions, setRevisions] = useState<ContentRevisionItem[]>([]);
  const [loading, setLoading] = useState(Boolean(entryId));
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!entryId) return;
    setLoading(true);
    try {
      setRevisions(await adminContentService.listRevisions(entryId));
    } finally {
      setLoading(false);
    }
  }, [entryId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRestore(revNum: number) {
    if (!entryId) return;
    await adminContentService.restoreRevision(entryId, revNum);
    setNotice(`Restored revision #${revNum}`);
    await load();
  }

  return (
    <AdminShell
      title="Content Revision History"
      description="Inspect immutable snapshots and restore previous revisions."
      actions={
        entryId ? (
          <Link
            href={`/admin/content/${entryId}/edit`}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Back to Editor
          </Link>
        ) : undefined
      }
    >
      {notice ? (
        <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
          {notice}
        </div>
      ) : null}
      {!entryId ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          Select an entry from Dynamic Content to view its revisions.
        </div>
      ) : loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading revisions...</div>
      ) : (
        <div className="space-y-3">
          {revisions.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold">Rev #{rev.revisionNumber}</span>
                  <StatusBadge status={rev.publicationStatus} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(rev.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {rev.changeSummary || "No summary"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleRestore(rev.revisionNumber)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminContentRevisionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <RevisionsContent />
    </Suspense>
  );
}
