"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Activity,
  Award,
  Briefcase,
  Building2,
  FileCheck,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Navigation,
  Settings,
  Shield,
  Sun,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useAdminAuth } from "@/features/admin/admin-context";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
}

const NAV_GROUPS: Array<{ heading: string; items: NavItem[] }> = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, permission: "dashboard:read" },
    ],
  },
  {
    heading: "Dynamic Engine",
    items: [
      { label: "Dynamic Content", href: "/admin/content", icon: Layers, permission: "content.read" },
      { label: "Templates", href: "/admin/content/templates", icon: FileText, permission: "content.read" },
      { label: "Section Presets", href: "/admin/content/sections", icon: FolderTree, permission: "content.read" },
    ],
  },
  {
    heading: "Content & Exams",
    items: [
      { label: "Jobs", href: "/admin/jobs", icon: Briefcase, permission: "jobs:read" },
      { label: "Results", href: "/admin/results", icon: Award, permission: "results:read" },
      { label: "Admit Cards", href: "/admin/admit-cards", icon: FileCheck, permission: "admit_cards:read" },
      { label: "Answer Keys", href: "/admin/answer-keys", icon: KeyRound, permission: "answer_keys:read" },
    ],
  },
  {
    heading: "Taxonomies",
    items: [
      { label: "Categories", href: "/admin/categories", icon: FolderTree, permission: "taxonomies:read" },
      { label: "Organizations", href: "/admin/organizations", icon: Building2, permission: "taxonomies:read" },
      { label: "Departments", href: "/admin/departments", icon: Building2, permission: "taxonomies:read" },
      { label: "Recruitment Boards", href: "/admin/recruitment-boards", icon: Shield, permission: "taxonomies:read" },
    ],
  },
  {
    heading: "CMS & Assets",
    items: [
      { label: "Media Library", href: "/admin/media", icon: ImageIcon, permission: "media:read" },
      { label: "Pages", href: "/admin/pages", icon: FileText, permission: "cms:read" },
      { label: "Menus", href: "/admin/menus", icon: Navigation, permission: "cms:read" },
      { label: "SEO Settings", href: "/admin/seo", icon: Globe, permission: "cms:read" },
    ],
  },
  {
    heading: "Monetization",
    items: [
      { label: "Advertisements", href: "/admin/advertisements", icon: Megaphone, permission: "ads.read" },
    ],
  },
  {
    heading: "Administration",
    items: [
      { label: "Users", href: "/admin/users", icon: Users, permission: "users:read" },
      { label: "Roles", href: "/admin/roles", icon: UserCheck, permission: "roles:read" },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: Activity, permission: "audit_logs:read" },
      { label: "Settings", href: "/admin/settings", icon: Settings, permission: "settings:read" },
    ],
  },
];

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoading, error, logout, hasPermission } = useAdminAuth();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Verifying administrative session...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="max-w-md rounded-xl border border-rose-300 bg-white p-6 text-center shadow-sm dark:border-rose-800 dark:bg-slate-900">
          <h1 className="text-lg font-semibold text-rose-700 dark:text-rose-300">
            Admin Session Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <Link
            href="/admin/login"
            className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <Link href="/admin/dashboard" className="text-base font-bold tracking-tight">
          Portal Admin CMS
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1 text-slate-500 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin Navigation">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.permission || hasPermission(item.permission)
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.heading}>
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.heading}
              </p>
              <ul className="mt-1.5 space-y-1">
                {visibleItems.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-blue-600 text-white"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <Link
          href="/admin/profile"
          className="block rounded-lg px-2.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <div className="font-semibold text-slate-900 dark:text-slate-100">{user.full_name}</div>
          <div className="truncate text-slate-500 dark:text-slate-400">{user.email}</div>
          <div className="mt-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            {user.roles.join(", ")}
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-white dark:bg-slate-900">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            {actions}
            <Link
              href="/hi"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline-flex"
            >
              Public Portal
            </Link>
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {description ? (
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{description}</p>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
