"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/features/admin/admin-shell";
import { JobForm } from "@/features/admin/job-form";
import { adminService } from "@/services/admin/admin.service";
import type { AdminJobItem } from "@/types/admin";

export default function AdminEditJobPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<AdminJobItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    adminService
      .getJob(params.id)
      .then((res) => setJob(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load job."));
  }, [params?.id]);

  return (
    <AdminShell title="Edit Job Notification">
      {error && <p className="text-sm text-rose-600">{error}</p>}
      {!job && !error && <p className="text-sm text-slate-500">Loading job...</p>}
      {job && <JobForm initial={job} />}
    </AdminShell>
  );
}
