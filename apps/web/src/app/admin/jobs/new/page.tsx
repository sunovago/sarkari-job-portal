"use client";

import { AdminShell } from "@/features/admin/admin-shell";
import { JobForm } from "@/features/admin/job-form";

export default function AdminNewJobPage() {
  return (
    <AdminShell title="Create Job Draft">
      <JobForm />
    </AdminShell>
  );
}
