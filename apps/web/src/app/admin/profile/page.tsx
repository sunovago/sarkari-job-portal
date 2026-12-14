"use client";

import React, { useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";
import { ApiClientError } from "@/lib/api-client";

export default function AdminProfilePage() {
  const { user } = useAdminAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    setError(null);
    try {
      await adminService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setStatusMessage("Password updated and all other active sessions revoked.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update password.");
    }
  }

  return (
    <AdminShell title="My Profile & Security">
      <div className="max-w-xl space-y-6">
        {user && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold">{user.full_name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            <p className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400">
              Roles: {user.roles.join(", ")}
            </p>
          </div>
        )}

        <form
          onSubmit={handleChangePassword}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-base font-semibold">Change Password</h2>
          {statusMessage && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
              {statusMessage}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              New Password (min 12 chars)
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Update Password
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
