"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { adminService } from "@/services/admin/admin.service";
import type { AdminRoleItem } from "@/types/admin";

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminService
      .listRoles()
      .then((res) => setRoles(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load roles."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="RBAC Roles & Permissions">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {loading ? (
        <p className="text-sm text-slate-500">Loading roles...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((role) => (
            <div
              key={role.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">{role.name}</h2>
                <span className="text-xs text-slate-500">
                  {role.permissions.length} permissions
                </span>
              </div>
              {role.description && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {role.description}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {role.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
