<<<<<<< HEAD
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { ServerStatusBadge } from "@/components/servers/server-status-badge";
import { apiRequest } from "@/lib/api";

interface MonitoringServer {
  id: number;
  name: string;
  status: string | null;
  projectName: string | null;
  metric: {
    cpuUsage: number;
    ramUsage: number;
    isUp: boolean;
    timestamp: string;
  } | null;
}

interface Overview {
  totalMonitoredServers: number;
  availableServers: number;
  unavailableServers: number;
  averageCpuUsage: number;
  averageRamUsage: number;
  servers: MonitoringServer[];
}

export default function MonitoringOverviewPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [chartData, setChartData] = useState<MonitoringPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const data = await apiRequest<Overview>("/monitoring/overview");
      setOverview(data);
      setError("");
      if (data.servers.some((server) => server.metric)) {
        setChartData((previous) => [
          ...previous,
          {
            timestamp: new Date().toISOString(),
            cpuUsage: data.averageCpuUsage,
            ramUsage: data.averageRamUsage,
          },
        ].slice(-90));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load monitoring overview");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const stats = [
    { label: "Monitored servers", value: overview?.totalMonitoredServers ?? 0, tone: "text-white" },
    { label: "Online", value: overview?.availableServers ?? 0, tone: "text-emerald-300" },
    { label: "Offline", value: overview?.unavailableServers ?? 0, tone: "text-red-300" },
    { label: "Average CPU / RAM", value: `${overview?.averageCpuUsage ?? 0}% / ${overview?.averageRamUsage ?? 0}%`, tone: "text-blue-300" },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Infrastructure</p>
        <h1 className="mt-1 text-3xl font-semibold">Monitoring</h1>
        <p className="mt-2 text-sm text-slate-400">Simulated CPU, memory, and availability measurements refresh every 10 seconds.</p>
      </div>
      {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${stat.tone}`}>{loading ? "—" : stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonitoringLineChart data={chartData} metric="cpuUsage" title="Average CPU usage" />
        <MonitoringLineChart data={chartData} metric="ramUsage" title="Average RAM usage" />
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-800">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-medium">Server monitoring</h2>
        </div>
        {loading && !overview ? (
          <div className="p-8 text-center text-slate-400">Loading monitored servers...</div>
        ) : !overview?.servers.length ? (
          <div className="p-8 text-center text-slate-400">No servers are registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Server</th><th className="px-5 py-4">Project</th><th className="px-5 py-4">CPU</th><th className="px-5 py-4">RAM</th><th className="px-5 py-4">Availability</th><th className="px-5 py-4">Last measurement</th></tr></thead>
              <tbody className="divide-y divide-slate-800">{overview.servers.map((server) => (
                <tr key={server.id} className="text-sm">
                  <td className="px-5 py-4 font-medium"><Link href={`/dashboard/monitoring/${server.id}`} className="text-blue-300 hover:text-blue-200">{server.name}</Link></td>
                  <td className="px-5 py-4 text-slate-400">{server.projectName ?? "—"}</td>
                  <td className="px-5 py-4 text-slate-300">{server.metric ? `${server.metric.cpuUsage}%` : "—"}</td>
                  <td className="px-5 py-4 text-slate-300">{server.metric ? `${server.metric.ramUsage}%` : "—"}</td>
                  <td className="px-5 py-4">{server.metric ? <span className={`text-xs font-medium ${server.metric.isUp ? "text-emerald-300" : "text-red-300"}`}>{server.metric.isUp ? "Online" : "Offline"}</span> : <ServerStatusBadge status={server.status ?? "STOPPED"} />}</td>
                  <td className="px-5 py-4 text-slate-400">{server.metric ? new Date(server.metric.timestamp).toLocaleTimeString() : "Waiting for first sample"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
=======
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { ServerStatusBadge } from "@/components/servers/server-status-badge";
import { apiRequest } from "@/lib/api";

interface MonitoringServer {
  id: number;
  name: string;
  status: string | null;
  projectName: string | null;
  metric: {
    cpuUsage: number;
    ramUsage: number;
    isUp: boolean;
    timestamp: string;
  } | null;
}

interface Overview {
  totalMonitoredServers: number;
  availableServers: number;
  unavailableServers: number;
  averageCpuUsage: number;
  averageRamUsage: number;
  servers: MonitoringServer[];
}

export default function MonitoringOverviewPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [chartData, setChartData] = useState<MonitoringPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const data = await apiRequest<Overview>("/monitoring/overview");
      setOverview(data);
      setError("");
      if (data.servers.some((server) => server.metric)) {
        setChartData((previous) => [
          ...previous,
          {
            timestamp: new Date().toISOString(),
            cpuUsage: data.averageCpuUsage,
            ramUsage: data.averageRamUsage,
          },
        ].slice(-90));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load monitoring overview");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const stats = [
    { label: "Monitored servers", value: overview?.totalMonitoredServers ?? 0, tone: "text-white" },
    { label: "Online", value: overview?.availableServers ?? 0, tone: "text-emerald-300" },
    { label: "Offline", value: overview?.unavailableServers ?? 0, tone: "text-red-300" },
    { label: "Average CPU / RAM", value: `${overview?.averageCpuUsage ?? 0}% / ${overview?.averageRamUsage ?? 0}%`, tone: "text-blue-300" },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Infrastructure</p>
        <h1 className="mt-1 text-3xl font-semibold">Monitoring</h1>
        <p className="mt-2 text-sm text-slate-400">Simulated CPU, memory, and availability measurements refresh every 10 seconds.</p>
      </div>
      {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${stat.tone}`}>{loading ? "—" : stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonitoringLineChart data={chartData} metric="cpuUsage" title="Average CPU usage" />
        <MonitoringLineChart data={chartData} metric="ramUsage" title="Average RAM usage" />
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-800">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-medium">Server monitoring</h2>
        </div>
        {loading && !overview ? (
          <div className="p-8 text-center text-slate-400">Loading monitored servers...</div>
        ) : !overview?.servers.length ? (
          <div className="p-8 text-center text-slate-400">No servers are registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Server</th><th className="px-5 py-4">Project</th><th className="px-5 py-4">CPU</th><th className="px-5 py-4">RAM</th><th className="px-5 py-4">Availability</th><th className="px-5 py-4">Last measurement</th></tr></thead>
              <tbody className="divide-y divide-slate-800">{overview.servers.map((server) => (
                <tr key={server.id} className="text-sm">
                  <td className="px-5 py-4 font-medium"><Link href={`/dashboard/monitoring/${server.id}`} className="text-blue-300 hover:text-blue-200">{server.name}</Link></td>
                  <td className="px-5 py-4 text-slate-400">{server.projectName ?? "—"}</td>
                  <td className="px-5 py-4 text-slate-300">{server.metric ? `${server.metric.cpuUsage}%` : "—"}</td>
                  <td className="px-5 py-4 text-slate-300">{server.metric ? `${server.metric.ramUsage}%` : "—"}</td>
                  <td className="px-5 py-4">{server.metric ? <span className={`text-xs font-medium ${server.metric.isUp ? "text-emerald-300" : "text-red-300"}`}>{server.metric.isUp ? "Online" : "Offline"}</span> : <ServerStatusBadge status={server.status ?? "STOPPED"} />}</td>
                  <td className="px-5 py-4 text-slate-400">{server.metric ? new Date(server.metric.timestamp).toLocaleTimeString() : "Waiting for first sample"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
