"use client";

import React from "react";
import Link from "next/link";
import { BarChart3, Layers, Megaphone, Settings } from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";

const MODULES = [
  {
    title: "Ad Placements",
    description: "Configure page slots, positions, device targeting, and fallback rules.",
    href: "/admin/advertisements/placements",
    icon: Layers,
    perm: "ads.read",
  },
  {
    title: "Ad Campaigns",
    description: "Create, schedule, and manage AdSense, image, HTML, and sponsored campaigns.",
    href: "/admin/advertisements/campaigns",
    icon: Megaphone,
    perm: "ads.read",
  },
  {
    title: "Ad Analytics",
    description: "Inspect real recorded requests, impressions, clicks, and CTR by campaign.",
    href: "/admin/advertisements/analytics",
    icon: BarChart3,
    perm: "ads.view_analytics",
  },
  {
    title: "Provider & Consent Settings",
    description: "Configure Google AdSense publisher ID, script mode, and consent policy URLs.",
    href: "/admin/advertisements/settings",
    icon: Settings,
    perm: "ads.read",
  },
];

export default function AdminAdvertisementsOverviewPage() {
  const { hasPermission } = useAdminAuth();

  return (
    <AdminShell title="Advertisement Management">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {MODULES.filter((m) => hasPermission(m.perm)).map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold">{mod.title}</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {mod.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </AdminShell>
  );
}
