"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiClientError } from "@/lib/api-client";
import { adminService } from "@/services/admin/admin.service";
import type { AdminUserSummary } from "@/types/admin";

interface AdminAuthContextValue {
  user: AdminUserSummary | null;
  isLoading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUserSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await adminService.me();
      setUser(response.data);
    } catch (err) {
      setUser(null);
      if (err instanceof ApiClientError && err.status === 401) {
        if (pathname !== "/admin/login") {
          router.replace("/admin/login");
        }
      } else {
        setError(err instanceof Error ? err.message : "Failed to verify admin session.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsLoading(false);
      return;
    }
    void refreshUser();
  }, [pathname, refreshUser]);

  const logout = useCallback(async () => {
    try {
      await adminService.logout();
    } catch {
      // Clear local session state even if network call fails
    } finally {
      setUser(null);
      router.replace("/admin/login");
    }
  }, [router]);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.roles.includes("SUPER_ADMIN")) return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  return (
    <AdminAuthContext.Provider
      value={{ user, isLoading, error, refreshUser, logout, hasPermission }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
