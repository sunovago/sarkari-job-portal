"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminService } from "@/services/admin/admin.service";
import type { AdminMediaItem } from "@/types/admin";

export default function AdminMediaPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<AdminMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listMedia();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load media.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      await adminService.uploadMedia(file, true);
      await loadMedia();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await adminService.deleteMedia(id);
      await loadMedia();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  return (
    <AdminShell title="Media Library">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {hasPermission("media:upload") && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading..." : "Upload PDF / PNG / JPEG / WebP"}</span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              disabled={uploading}
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </label>
          <p className="mt-2 text-xs text-slate-500">
            Files are validated by MIME type, size limit, and binary magic bytes.
          </p>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading media...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Filename</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Object Key</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium">{m.original_filename}</td>
                  <td className="px-4 py-3 text-xs">{m.content_type}</td>
                  <td className="px-4 py-3 text-xs">{Math.round(m.size_bytes / 1024)} KB</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{m.object_key}</td>
                  <td className="px-4 py-3">
                    {hasPermission("media:delete") && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(m.id)}
                        className="inline-flex items-center gap-1 rounded border border-rose-300 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    )}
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
