<<<<<<< HEAD
"use client";

import { Suspense } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { ServerStatusBadge } from "@/components/servers/server-status-badge";
import { apiRequest } from "@/lib/api";

interface ServerRecord {
  id: number;
  name: string;
  status: string;
  region: string;
  provider: string;
  project?: { name: string };
}

interface Summary {
  currentCpuUsage: number | null;
  currentRamUsage: number | null;
  isUp: boolean | null;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  measurementCount: number;
}

interface HistoryResponse {
  data: MonitoringPoint[];
  total: number;
}

const ranges = [
  { label: "Last 15 minutes", value: 15 * 60 * 1000 },
  { label: "Last hour", value: 60 * 60 * 1000 },
  { label: "Last 24 hours", value: 24 * 60 * 60 * 1000 },
];

export default function ServerMonitoringPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 p-10 text-slate-400">Loading monitoring details...</div>}>
      <ServerMonitoringContent />
    </Suspense>
  );
}

function ServerMonitoringContent() {
  const params = useParams<{ serverId: string }>();
  const serverId = Number(params.serverId);
  const invalidServerId = !Number.isSafeInteger(serverId) || serverId <= 0;
  const [server, setServer] = useState<ServerRecord | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [history, setHistory] = useState<MonitoringPoint[]>([]);
  const [range, setRange] = useState(ranges[0].value);
  const [loading, setLoading] = useState(!invalidServerId);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const loadMetrics = useCallback(async () => {
    if (!Number.isSafeInteger(serverId) || serverId <= 0 || inFlight.current) {
      return;
    }
    inFlight.current = true;
    const to = new Date();
    const from = new Date(to.getTime() - range);
    const query = new URLSearchParams({
      from: from.toISOString(),
      to: to.toISOString(),
      page: "1",
      limit: "1000",
    });
    try {
      const [summaryData, historyResponse] = await Promise.all([
        apiRequest<Summary>(`/monitoring/servers/${serverId}/summary`),
        apiRequest<HistoryResponse>(
          `/monitoring/servers/${serverId}/history?${query.toString()}`,
        ),
      ]);
      setSummary(summaryData);
      setHistory([...historyResponse.data].reverse());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load monitoring data");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [range, serverId]);

  useEffect(() => {
    if (invalidServerId) {
      return;
    }
    apiRequest<ServerRecord>(`/servers/${serverId}`)
      .then(setServer)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Unable to load server"),
      );
  }, [invalidServerId, serverId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void loadMetrics(), 0);
    const timer = window.setInterval(() => void loadMetrics(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [loadMetrics]);

  const measurements = [
    { label: "CPU usage", value: summary?.currentCpuUsage, unit: "%" },
    { label: "RAM usage", value: summary?.currentRamUsage, unit: "%" },
    { label: "Average CPU", value: summary?.averageCpuUsage, unit: "%" },
    { label: "Average RAM", value: summary?.averageRamUsage, unit: "%" },
  ];
  const displayError = invalidServerId ? "Invalid server ID" : error;

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-blue-300">Monitoring / Server</p>
          <h1 className="mt-1 text-3xl font-semibold">{server?.name ?? `Server ${serverId}`}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
            {server && <><span>{server.provider}</span><span>{server.region}</span><span>{server.project?.name}</span><ServerStatusBadge status={server.status} /></>}
            <span className={summary?.isUp ? "text-emerald-300" : "text-red-300"}>
              {summary?.isUp === null || summary?.isUp === undefined
                ? "Availability pending"
                : summary.isUp
                  ? "Online"
                  : "Offline"}
            </span>
          </div>
        </div>
        <label className="text-sm text-slate-400">
          Time range
          <select
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            className="ml-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-slate-200"
          >
            {ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </div>
      {displayError && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{displayError}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {measurements.map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {loading ? "—" : item.value === null || item.value === undefined ? "—" : `${item.value.toFixed(2)}${item.unit}`}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonitoringLineChart data={history} metric="cpuUsage" title="CPU usage history" />
        <MonitoringLineChart data={history} metric="ramUsage" title="RAM usage history" />
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="font-medium">Monitoring history</h2>
          <span className="text-xs text-slate-500">{summary?.measurementCount ?? 0} measurements total</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading history...</div>
        ) : history.length === 0 ? (
          <div className="p-8 text-center text-slate-400">No measurements in this time range yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Time</th><th className="px-5 py-4">CPU</th><th className="px-5 py-4">RAM</th><th className="px-5 py-4">Availability</th></tr></thead>
              <tbody className="divide-y divide-slate-800">{history.slice().reverse().map((metric, index) => (
                <tr key={`${metric.timestamp}-${index}`} className="text-sm">
                  <td className="px-5 py-4 text-slate-400">{new Date(metric.timestamp).toLocaleString()}</td>
                  <td className="px-5 py-4">{Number(metric.cpuUsage).toFixed(2)}%</td>
                  <td className="px-5 py-4">{Number(metric.ramUsage).toFixed(2)}%</td>
                  <td className={`px-5 py-4 ${metric.isUp === false ? "text-red-300" : "text-emerald-300"}`}>{metric.isUp === false ? "Offline" : "Online"}</td>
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

import { Suspense } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  MonitoringLineChart,
  MonitoringPoint,
} from "@/components/monitoring/monitoring-line-chart";
import { ServerStatusBadge } from "@/components/servers/server-status-badge";
import { apiRequest } from "@/lib/api";

interface ServerRecord {
  id: number;
  name: string;
  status: string;
  region: string;
  provider: string;
  project?: { name: string };
}

interface Summary {
  currentCpuUsage: number | null;
  currentRamUsage: number | null;
  isUp: boolean | null;
  averageCpuUsage: number | null;
  averageRamUsage: number | null;
  measurementCount: number;
}

interface HistoryResponse {
  data: MonitoringPoint[];
  total: number;
}

const ranges = [
  { label: "Last 15 minutes", value: 15 * 60 * 1000 },
  { label: "Last hour", value: 60 * 60 * 1000 },
  { label: "Last 24 hours", value: 24 * 60 * 60 * 1000 },
];

export default function ServerMonitoringPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 p-10 text-slate-400">Loading monitoring details...</div>}>
      <ServerMonitoringContent />
    </Suspense>
  );
}

function ServerMonitoringContent() {
  const params = useParams<{ serverId: string }>();
  const serverId = Number(params.serverId);
  const invalidServerId = !Number.isSafeInteger(serverId) || serverId <= 0;
  const [server, setServer] = useState<ServerRecord | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [history, setHistory] = useState<MonitoringPoint[]>([]);
  const [range, setRange] = useState(ranges[0].value);
  const [loading, setLoading] = useState(!invalidServerId);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const loadMetrics = useCallback(async () => {
    if (!Number.isSafeInteger(serverId) || serverId <= 0 || inFlight.current) {
      return;
    }
    inFlight.current = true;
    const to = new Date();
    const from = new Date(to.getTime() - range);
    const query = new URLSearchParams({
      from: from.toISOString(),
      to: to.toISOString(),
      page: "1",
      limit: "1000",
    });
    try {
      const [summaryData, historyResponse] = await Promise.all([
        apiRequest<Summary>(`/monitoring/servers/${serverId}/summary`),
        apiRequest<HistoryResponse>(
          `/monitoring/servers/${serverId}/history?${query.toString()}`,
        ),
      ]);
      setSummary(summaryData);
      setHistory([...historyResponse.data].reverse());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load monitoring data");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [range, serverId]);

  useEffect(() => {
    if (invalidServerId) {
      return;
    }
    apiRequest<ServerRecord>(`/servers/${serverId}`)
      .then(setServer)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Unable to load server"),
      );
  }, [invalidServerId, serverId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void loadMetrics(), 0);
    const timer = window.setInterval(() => void loadMetrics(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [loadMetrics]);

  const measurements = [
    { label: "CPU usage", value: summary?.currentCpuUsage, unit: "%" },
    { label: "RAM usage", value: summary?.currentRamUsage, unit: "%" },
    { label: "Average CPU", value: summary?.averageCpuUsage, unit: "%" },
    { label: "Average RAM", value: summary?.averageRamUsage, unit: "%" },
  ];
  const displayError = invalidServerId ? "Invalid server ID" : error;

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-blue-300">Monitoring / Server</p>
          <h1 className="mt-1 text-3xl font-semibold">{server?.name ?? `Server ${serverId}`}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
            {server && <><span>{server.provider}</span><span>{server.region}</span><span>{server.project?.name}</span><ServerStatusBadge status={server.status} /></>}
            <span className={summary?.isUp ? "text-emerald-300" : "text-red-300"}>
              {summary?.isUp === null || summary?.isUp === undefined
                ? "Availability pending"
                : summary.isUp
                  ? "Online"
                  : "Offline"}
            </span>
          </div>
        </div>
        <label className="text-sm text-slate-400">
          Time range
          <select
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            className="ml-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-slate-200"
          >
            {ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </div>
      {displayError && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{displayError}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {measurements.map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {loading ? "—" : item.value === null || item.value === undefined ? "—" : `${item.value.toFixed(2)}${item.unit}`}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonitoringLineChart data={history} metric="cpuUsage" title="CPU usage history" />
        <MonitoringLineChart data={history} metric="ramUsage" title="RAM usage history" />
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="font-medium">Monitoring history</h2>
          <span className="text-xs text-slate-500">{summary?.measurementCount ?? 0} measurements total</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading history...</div>
        ) : history.length === 0 ? (
          <div className="p-8 text-center text-slate-400">No measurements in this time range yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Time</th><th className="px-5 py-4">CPU</th><th className="px-5 py-4">RAM</th><th className="px-5 py-4">Availability</th></tr></thead>
              <tbody className="divide-y divide-slate-800">{history.slice().reverse().map((metric, index) => (
                <tr key={`${metric.timestamp}-${index}`} className="text-sm">
                  <td className="px-5 py-4 text-slate-400">{new Date(metric.timestamp).toLocaleString()}</td>
                  <td className="px-5 py-4">{Number(metric.cpuUsage).toFixed(2)}%</td>
                  <td className="px-5 py-4">{Number(metric.ramUsage).toFixed(2)}%</td>
                  <td className={`px-5 py-4 ${metric.isUp === false ? "text-red-300" : "text-emerald-300"}`}>{metric.isUp === false ? "Offline" : "Online"}</td>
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
