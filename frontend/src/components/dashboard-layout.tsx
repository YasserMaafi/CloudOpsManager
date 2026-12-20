<<<<<<< HEAD
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";

const navigation = [
  { label: "Dashboard", href: "/dashboard", enabled: true },
  { label: "Teams", href: "/dashboard/teams", enabled: true },
  { label: "Projects", href: "/dashboard/projects", enabled: true },
  { label: "Environments", href: "/dashboard/environments", enabled: true },
  { label: "Servers", href: "/dashboard/servers", enabled: true },
  { label: "Applications", href: "/dashboard/applications", enabled: true },
  { label: "Monitoring", href: "/dashboard/monitoring", enabled: true },
  { label: "Alerts", href: "/dashboard/alerts", enabled: true },
  { label: "Alert Rules", href: "/dashboard/alert-rules", enabled: true },
  { label: "Users", href: "/dashboard/users", enabled: true, adminOnly: true },
  { label: "Profile", href: "/dashboard/profile", enabled: true },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useAuthenticatedRole();

  function logout() {
    window.localStorage.removeItem("cloudops_access_token");
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-800 bg-slate-950 px-4 py-6 lg:block">
        <Link href="/dashboard/teams" className="flex items-center gap-3 px-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 font-bold">
            CO
          </span>
          <span className="font-semibold">CloudOps Manager</span>
        </Link>
        <nav className="mt-8 space-y-1" aria-label="Dashboard navigation">
          {navigation.map((item) =>
            item.adminOnly && profile?.role !== "ADMIN" ? null : item.enabled ? (
              <Link
                key={item.label}
                href={item.href}
                className={`block rounded-lg px-3 py-2.5 text-sm transition ${
                  (pathname === item.href ||
                    (item.href === "/dashboard/monitoring" &&
                    pathname.startsWith("/dashboard/monitoring/")) ||
                  (item.href === "/dashboard/alerts" &&
                    pathname.startsWith("/dashboard/alerts")) ||
                  (item.href === "/dashboard/alert-rules" &&
                    pathname.startsWith("/dashboard/alert-rules")))
                    ? "bg-blue-500/15 text-blue-300"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.label}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-600"
              >
                {item.label}
                {item.label !== "Dashboard" && (
                  <span className="text-[10px] uppercase">Soon</span>
                )}
              </span>
            ),
          )}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 backdrop-blur">
          <span className="text-sm text-slate-400">Infrastructure</span>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-800" />
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-900"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
=======
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";

const navigation = [
  { label: "Dashboard", href: "/dashboard", enabled: true },
  { label: "Teams", href: "/dashboard/teams", enabled: true },
  { label: "Projects", href: "/dashboard/projects", enabled: true },
  { label: "Environments", href: "/dashboard/environments", enabled: true },
  { label: "Servers", href: "/dashboard/servers", enabled: true },
  { label: "Applications", href: "/dashboard/applications", enabled: true },
  { label: "Monitoring", href: "/dashboard/monitoring", enabled: true },
  { label: "Alerts", href: "/dashboard/alerts", enabled: true },
  { label: "Alert Rules", href: "/dashboard/alert-rules", enabled: true },
  { label: "Users", href: "/dashboard/users", enabled: true, adminOnly: true },
  { label: "Profile", href: "/dashboard/profile", enabled: true },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useAuthenticatedRole();

  function logout() {
    window.localStorage.removeItem("cloudops_access_token");
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-800 bg-slate-950 px-4 py-6 lg:block">
        <Link href="/dashboard/teams" className="flex items-center gap-3 px-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 font-bold">
            CO
          </span>
          <span className="font-semibold">CloudOps Manager</span>
        </Link>
        <nav className="mt-8 space-y-1" aria-label="Dashboard navigation">
          {navigation.map((item) =>
            item.adminOnly && profile?.role !== "ADMIN" ? null : item.enabled ? (
              <Link
                key={item.label}
                href={item.href}
                className={`block rounded-lg px-3 py-2.5 text-sm transition ${
                  (pathname === item.href ||
                    (item.href === "/dashboard/monitoring" &&
                    pathname.startsWith("/dashboard/monitoring/")) ||
                  (item.href === "/dashboard/alerts" &&
                    pathname.startsWith("/dashboard/alerts")) ||
                  (item.href === "/dashboard/alert-rules" &&
                    pathname.startsWith("/dashboard/alert-rules")))
                    ? "bg-blue-500/15 text-blue-300"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.label}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-600"
              >
                {item.label}
                {item.label !== "Dashboard" && (
                  <span className="text-[10px] uppercase">Soon</span>
                )}
              </span>
            ),
          )}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 backdrop-blur">
          <span className="text-sm text-slate-400">Infrastructure</span>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-800" />
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-900"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
>>>>>>> origin/main
