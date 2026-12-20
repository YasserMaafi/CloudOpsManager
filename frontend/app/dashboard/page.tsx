<<<<<<< HEAD
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertSeverityBadge, AlertStatusBadge } from "@/components/alerts/alert-badges";
import {
  ActivityEvent,
  RecentActivity,
} from "@/components/dashboard/recent-activity";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { apiRequest } from "@/lib/api";

type MonitoringRange = "1h" | "6h" | "24h" | "7d";

interface DashboardOverview {
  totalProjects: number;
  totalServers: number;
  totalApplications: number;
  totalActiveAlerts: number;
  totalAcknowledgedAlerts: number;
  totalResolvedAlerts: number;
  onlineServers: number;
  offlineServers: number;
  errorServers: number;
  runningApplications: number;
  stoppedApplications: number;
  errorApplications: number;
  deployingApplications: number;
  alertsBySeverity: Record<string, number>;
  alertsByStatus: Record<string, number>;
  projectsWithServers: number;
  projectsWithoutServers: number;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  currentMetricTimestamp: string | null;
  monitoringWindowMinutes: number;
}

interface MonitoringResponse {
  range: MonitoringRange;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  data: MonitoringPoint[];
}

const ranges: Array<{ value: MonitoringRange; label: string }> = [
  { value: "1h", label: "Last hour" },
  { value: "6h", label: "Last 6 hours" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
];

const severities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;

function SeverityBreakdown({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return (
    <div className="space-y-3">
      {severities.map((severity) => (
        <div key={severity} className="flex items-center justify-between gap-3">
          <AlertSeverityBadge severity={severity} />
          <div className="flex flex-1 items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-400"
                style={{ width: `${total ? (counts[severity] / total) * 100 : 0}%` }}
              />
            </div>
            <span className="w-6 text-right text-sm text-slate-300">{counts[severity] ?? 0}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function LoadingPanel({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [monitoring, setMonitoring] = useState<MonitoringResponse | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [range, setRange] = useState<MonitoringRange>("24h");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      const [overviewResult, monitoringResult, activityResult] = await Promise.all([
        apiRequest<DashboardOverview>("/dashboard/overview"),
        apiRequest<MonitoringResponse>(`/dashboard/monitoring?range=${range}`),
        apiRequest<ActivityEvent[]>("/dashboard/activity"),
      ]);
      if (currentRequestId === requestId.current) {
        setOverview(overviewResult);
        setMonitoring(monitoringResult);
        setActivity(activityResult);
      }
    } catch (err) {
      if (currentRequestId === requestId.current) {
        setError(err instanceof Error ? err.message : "Unable to load dashboard data");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [range]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const stats = overview
    ? [
        {
          label: "Projects",
          value: overview.totalProjects,
          detail: `${overview.projectsWithServers} with servers · ${overview.projectsWithoutServers} without`,
          href: "/dashboard/projects",
          tone: "text-white",
        },
        {
          label: "Servers",
          value: overview.totalServers,
          detail: `${overview.onlineServers} online · ${overview.offlineServers} offline · ${overview.errorServers} error`,
          href: "/dashboard/servers",
          tone: "text-blue-300",
        },
        {
          label: "Applications",
          value: overview.totalApplications,
          detail: `${overview.runningApplications} running · ${overview.stoppedApplications} stopped · ${overview.errorApplications} errors`,
          href: "/dashboard/applications",
          tone: "text-violet-300",
        },
        {
          label: "Active alerts",
          value: overview.totalActiveAlerts,
          detail: `${overview.totalAcknowledgedAlerts} acknowledged · ${overview.totalResolvedAlerts} resolved`,
          href: "/dashboard/alerts",
          tone: overview.totalActiveAlerts > 0 ? "text-red-300" : "text-emerald-300",
        },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-blue-300">CloudOps Manager</p>
          <h1 className="mt-1 text-3xl font-semibold">Infrastructure overview</h1>
          <p className="mt-2 text-sm text-slate-400">
            Live summary of your projects, services, monitoring, and incidents.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setRefreshing(true); void load(); }}
          disabled={refreshing}
          className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-900 disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className="underline">Retry</button>
        </div>
      )}

      {loading && !overview ? (
        <LoadingPanel>Loading infrastructure overview...</LoadingPanel>
      ) : overview ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <DashboardStatCard key={stat.label} {...stat} />
            ))}
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-medium">Resource monitoring</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Available-server averages for the selected time range
                  </p>
                </div>
                <label className="sr-only" htmlFor="monitoring-range">Monitoring time range</label>
                <select
                  id="monitoring-range"
                  value={range}
                  onChange={(event) => setRange(event.target.value as MonitoringRange)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                >
                  {ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </div>
              {monitoring ? (
                <>
                  <div className="mb-4 flex gap-5 text-xs text-slate-400">
                    <span>Avg CPU: <strong className="text-blue-300">{monitoring.averageCpuUsage === null ? "—" : `${monitoring.averageCpuUsage}%`}</strong></span>
                    <span>Avg RAM: <strong className="text-violet-300">{monitoring.averageRamUsage === null ? "—" : `${monitoring.averageRamUsage}%`}</strong></span>
                  </div>
                  <div className="space-y-4">
                    <MonitoringLineChart data={monitoring.data} metric="cpuUsage" title="CPU usage" />
                    <MonitoringLineChart data={monitoring.data} metric="ramUsage" title="RAM usage" />
                  </div>
                </>
              ) : (
                <LoadingPanel>Loading monitoring measurements...</LoadingPanel>
              )}
            </section>

            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-medium">Infrastructure status</h2>
                  <Link href="/dashboard/servers" className="text-xs text-blue-300">All servers</Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Online", count: overview.onlineServers, color: "text-emerald-300", dot: "bg-emerald-400" },
                    { label: "Offline", count: overview.offlineServers, color: "text-slate-300", dot: "bg-slate-400" },
                    { label: "Error", count: overview.errorServers, color: "text-red-300", dot: "bg-red-400" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <p className="flex items-center gap-2 text-xs text-slate-400"><span className={`h-2 w-2 rounded-full ${item.dot}`} />{item.label}</p>
                      <p className={`mt-2 text-2xl font-semibold ${item.color}`}>{item.count}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  {overview.currentMetricTimestamp
                    ? `Latest available metric: ${new Date(overview.currentMetricTimestamp).toLocaleString()}`
                    : `No available metrics in the last ${overview.monitoringWindowMinutes} minutes.`}
                </p>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Applications</h2>
                  <Link href="/dashboard/applications" className="text-xs text-blue-300">Manage</Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Running</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-300">{overview.runningApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Stopped</p>
                    <p className="mt-1 text-xl font-semibold text-slate-300">{overview.stoppedApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Errors</p>
                    <p className="mt-1 text-xl font-semibold text-red-300">{overview.errorApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Deploying</p>
                    <p className="mt-1 text-xl font-semibold text-blue-300">{overview.deployingApplications}</p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-medium">Alert overview</h2>
                  <Link href="/dashboard/alerts" className="text-xs text-blue-300">View incidents</Link>
                </div>
                <div className="mb-5 flex flex-wrap gap-2">
                  {(["ACTIVE", "ACKNOWLEDGED", "RESOLVED"] as const).map((status) => (
                    <div key={status} className="flex items-center gap-2 rounded-lg bg-slate-950/60 px-3 py-2">
                      <AlertStatusBadge status={status} />
                      <span className="text-sm text-slate-200">{overview.alertsByStatus[status] ?? 0}</span>
                    </div>
                  ))}
                </div>
                <SeverityBreakdown counts={overview.alertsBySeverity} />
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Projects</h2>
                  <Link href="/dashboard/projects" className="text-xs text-blue-300">View projects</Link>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs text-slate-500">With servers</p>
                    <p className="mt-1 text-2xl font-semibold text-blue-300">{overview.projectsWithServers}</p>
                  </div>
                  <div className="h-9 border-l border-slate-800" />
                  <div>
                    <p className="text-xs text-slate-500">Without servers</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-300">{overview.projectsWithoutServers}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="mt-6">
            <RecentActivity events={activity} loading={loading} />
          </div>
        </>
      ) : (
        <LoadingPanel>Dashboard data is currently unavailable. Retry to load the latest data.</LoadingPanel>
      )}
    </DashboardLayout>
  );
}
=======
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertSeverityBadge, AlertStatusBadge } from "@/components/alerts/alert-badges";
import {
  ActivityEvent,
  RecentActivity,
} from "@/components/dashboard/recent-activity";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { apiRequest } from "@/lib/api";

type MonitoringRange = "1h" | "6h" | "24h" | "7d";

interface DashboardOverview {
  totalProjects: number;
  totalServers: number;
  totalApplications: number;
  totalActiveAlerts: number;
  totalAcknowledgedAlerts: number;
  totalResolvedAlerts: number;
  onlineServers: number;
  offlineServers: number;
  errorServers: number;
  runningApplications: number;
  stoppedApplications: number;
  errorApplications: number;
  deployingApplications: number;
  alertsBySeverity: Record<string, number>;
  alertsByStatus: Record<string, number>;
  projectsWithServers: number;
  projectsWithoutServers: number;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  currentMetricTimestamp: string | null;
  monitoringWindowMinutes: number;
}

interface MonitoringResponse {
  range: MonitoringRange;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  data: MonitoringPoint[];
}

const ranges: Array<{ value: MonitoringRange; label: string }> = [
  { value: "1h", label: "Last hour" },
  { value: "6h", label: "Last 6 hours" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
];

const severities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;

function SeverityBreakdown({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return (
    <div className="space-y-3">
      {severities.map((severity) => (
        <div key={severity} className="flex items-center justify-between gap-3">
          <AlertSeverityBadge severity={severity} />
          <div className="flex flex-1 items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-400"
                style={{ width: `${total ? (counts[severity] / total) * 100 : 0}%` }}
              />
            </div>
            <span className="w-6 text-right text-sm text-slate-300">{counts[severity] ?? 0}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function LoadingPanel({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [monitoring, setMonitoring] = useState<MonitoringResponse | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [range, setRange] = useState<MonitoringRange>("24h");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      const [overviewResult, monitoringResult, activityResult] = await Promise.all([
        apiRequest<DashboardOverview>("/dashboard/overview"),
        apiRequest<MonitoringResponse>(`/dashboard/monitoring?range=${range}`),
        apiRequest<ActivityEvent[]>("/dashboard/activity"),
      ]);
      if (currentRequestId === requestId.current) {
        setOverview(overviewResult);
        setMonitoring(monitoringResult);
        setActivity(activityResult);
      }
    } catch (err) {
      if (currentRequestId === requestId.current) {
        setError(err instanceof Error ? err.message : "Unable to load dashboard data");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [range]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const stats = overview
    ? [
        {
          label: "Projects",
          value: overview.totalProjects,
          detail: `${overview.projectsWithServers} with servers · ${overview.projectsWithoutServers} without`,
          href: "/dashboard/projects",
          tone: "text-white",
        },
        {
          label: "Servers",
          value: overview.totalServers,
          detail: `${overview.onlineServers} online · ${overview.offlineServers} offline · ${overview.errorServers} error`,
          href: "/dashboard/servers",
          tone: "text-blue-300",
        },
        {
          label: "Applications",
          value: overview.totalApplications,
          detail: `${overview.runningApplications} running · ${overview.stoppedApplications} stopped · ${overview.errorApplications} errors`,
          href: "/dashboard/applications",
          tone: "text-violet-300",
        },
        {
          label: "Active alerts",
          value: overview.totalActiveAlerts,
          detail: `${overview.totalAcknowledgedAlerts} acknowledged · ${overview.totalResolvedAlerts} resolved`,
          href: "/dashboard/alerts",
          tone: overview.totalActiveAlerts > 0 ? "text-red-300" : "text-emerald-300",
        },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-blue-300">CloudOps Manager</p>
          <h1 className="mt-1 text-3xl font-semibold">Infrastructure overview</h1>
          <p className="mt-2 text-sm text-slate-400">
            Live summary of your projects, services, monitoring, and incidents.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setRefreshing(true); void load(); }}
          disabled={refreshing}
          className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-900 disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className="underline">Retry</button>
        </div>
      )}

      {loading && !overview ? (
        <LoadingPanel>Loading infrastructure overview...</LoadingPanel>
      ) : overview ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <DashboardStatCard key={stat.label} {...stat} />
            ))}
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-medium">Resource monitoring</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Available-server averages for the selected time range
                  </p>
                </div>
                <label className="sr-only" htmlFor="monitoring-range">Monitoring time range</label>
                <select
                  id="monitoring-range"
                  value={range}
                  onChange={(event) => setRange(event.target.value as MonitoringRange)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                >
                  {ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </div>
              {monitoring ? (
                <>
                  <div className="mb-4 flex gap-5 text-xs text-slate-400">
                    <span>Avg CPU: <strong className="text-blue-300">{monitoring.averageCpuUsage === null ? "—" : `${monitoring.averageCpuUsage}%`}</strong></span>
                    <span>Avg RAM: <strong className="text-violet-300">{monitoring.averageRamUsage === null ? "—" : `${monitoring.averageRamUsage}%`}</strong></span>
                  </div>
                  <div className="space-y-4">
                    <MonitoringLineChart data={monitoring.data} metric="cpuUsage" title="CPU usage" />
                    <MonitoringLineChart data={monitoring.data} metric="ramUsage" title="RAM usage" />
                  </div>
                </>
              ) : (
                <LoadingPanel>Loading monitoring measurements...</LoadingPanel>
              )}
            </section>

            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-medium">Infrastructure status</h2>
                  <Link href="/dashboard/servers" className="text-xs text-blue-300">All servers</Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Online", count: overview.onlineServers, color: "text-emerald-300", dot: "bg-emerald-400" },
                    { label: "Offline", count: overview.offlineServers, color: "text-slate-300", dot: "bg-slate-400" },
                    { label: "Error", count: overview.errorServers, color: "text-red-300", dot: "bg-red-400" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <p className="flex items-center gap-2 text-xs text-slate-400"><span className={`h-2 w-2 rounded-full ${item.dot}`} />{item.label}</p>
                      <p className={`mt-2 text-2xl font-semibold ${item.color}`}>{item.count}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  {overview.currentMetricTimestamp
                    ? `Latest available metric: ${new Date(overview.currentMetricTimestamp).toLocaleString()}`
                    : `No available metrics in the last ${overview.monitoringWindowMinutes} minutes.`}
                </p>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Applications</h2>
                  <Link href="/dashboard/applications" className="text-xs text-blue-300">Manage</Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Running</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-300">{overview.runningApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Stopped</p>
                    <p className="mt-1 text-xl font-semibold text-slate-300">{overview.stoppedApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Errors</p>
                    <p className="mt-1 text-xl font-semibold text-red-300">{overview.errorApplications}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-4">
                    <p className="text-xs text-slate-500">Deploying</p>
                    <p className="mt-1 text-xl font-semibold text-blue-300">{overview.deployingApplications}</p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-medium">Alert overview</h2>
                  <Link href="/dashboard/alerts" className="text-xs text-blue-300">View incidents</Link>
                </div>
                <div className="mb-5 flex flex-wrap gap-2">
                  {(["ACTIVE", "ACKNOWLEDGED", "RESOLVED"] as const).map((status) => (
                    <div key={status} className="flex items-center gap-2 rounded-lg bg-slate-950/60 px-3 py-2">
                      <AlertStatusBadge status={status} />
                      <span className="text-sm text-slate-200">{overview.alertsByStatus[status] ?? 0}</span>
                    </div>
                  ))}
                </div>
                <SeverityBreakdown counts={overview.alertsBySeverity} />
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Projects</h2>
                  <Link href="/dashboard/projects" className="text-xs text-blue-300">View projects</Link>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs text-slate-500">With servers</p>
                    <p className="mt-1 text-2xl font-semibold text-blue-300">{overview.projectsWithServers}</p>
                  </div>
                  <div className="h-9 border-l border-slate-800" />
                  <div>
                    <p className="text-xs text-slate-500">Without servers</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-300">{overview.projectsWithoutServers}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="mt-6">
            <RecentActivity events={activity} loading={loading} />
          </div>
        </>
      ) : (
        <LoadingPanel>Dashboard data is currently unavailable. Retry to load the latest data.</LoadingPanel>
      )}
    </DashboardLayout>
  );
}
>>>>>>> origin/main
