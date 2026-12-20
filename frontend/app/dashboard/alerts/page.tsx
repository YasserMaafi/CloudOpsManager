<<<<<<< HEAD
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertsTable, AlertRow } from "@/components/alerts/alerts-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface AlertsResponse {
  data: AlertRow[];
  total: number;
  page: number;
  limit: number;
}

interface AlertOverview {
  active: number;
  acknowledged: number;
  resolved: number;
  total: number;
}

interface ServerOption {
  id: number;
  name: string;
}

interface ServerResponse {
  data: ServerOption[];
}

export default function AlertsPage() {
  const { profile } = useAuthenticatedRole();
  const canManage = profile?.role === "ADMIN" || profile?.role === "DEVOPS";
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [overview, setOverview] = useState<AlertOverview | null>(null);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [serverId, setServerId] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actingOn, setActingOn] = useState<number | null>(null);
  const inFlight = useRef(false);
  const limit = 20;

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) params.set("status", status);
      if (severity) params.set("severity", severity);
      if (serverId) params.set("serverId", serverId);
      const [list, counts] = await Promise.all([
        apiRequest<AlertsResponse>(`/alerts?${params.toString()}`),
        apiRequest<AlertOverview>("/alerts/overview"),
      ]);
      setAlerts(list.data);
      setTotal(list.total);
      setOverview(counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load alerts");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [page, serverId, severity, status]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    apiRequest<ServerResponse>("/servers?limit=100")
      .then((response) => setServers(response.data))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load servers");
      });
  }, []);

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value);
    setPage(1);
  }

  async function changeStatus(alert: AlertRow, action: "acknowledge" | "resolve") {
    setActingOn(alert.id);
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alerts/${alert.id}/${action}`, { method: "PATCH" });
      setSuccess(action === "acknowledge" ? "Incident acknowledged." : "Incident resolved.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update incident");
    } finally {
      setActingOn(null);
    }
  }

  const stats = [
    { label: "Active", value: overview?.active ?? 0, tone: "text-red-300" },
    { label: "Acknowledged", value: overview?.acknowledged ?? 0, tone: "text-yellow-300" },
    { label: "Resolved", value: overview?.resolved ?? 0, tone: "text-emerald-300" },
    { label: "All incidents", value: overview?.total ?? 0, tone: "text-white" },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Incident management</p>
        <h1 className="mt-1 text-3xl font-semibold">Alerts</h1>
        <p className="mt-2 text-sm text-slate-400">Review and manage threshold incidents. The list refreshes every 10 seconds.</p>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${stat.tone}`}>{overview ? stat.value : "—"}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-xs text-slate-400">
            Status
            <select
              value={status}
              onChange={(event) => updateFilter(setStatus, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Severity
            <select
              value={severity}
              onChange={(event) => updateFilter(setSeverity, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All severities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Server
            <select
              value={serverId}
              onChange={(event) => updateFilter(setServerId, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All servers</option>
              {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-800">
        <AlertsTable
          alerts={alerts}
          loading={loading}
          canManage={canManage}
          actingOnId={actingOn}
          onAcknowledge={(alert) => void changeStatus(alert, "acknowledge")}
          onResolve={(alert) => void changeStatus(alert, "resolve")}
        />
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-sm text-slate-400">
          <span>{total} incidents</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / limit))}</span>
            <button
              type="button"
              disabled={page >= Math.ceil(total / limit)}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
=======
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertsTable, AlertRow } from "@/components/alerts/alerts-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface AlertsResponse {
  data: AlertRow[];
  total: number;
  page: number;
  limit: number;
}

interface AlertOverview {
  active: number;
  acknowledged: number;
  resolved: number;
  total: number;
}

interface ServerOption {
  id: number;
  name: string;
}

interface ServerResponse {
  data: ServerOption[];
}

export default function AlertsPage() {
  const { profile } = useAuthenticatedRole();
  const canManage = profile?.role === "ADMIN" || profile?.role === "DEVOPS";
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [overview, setOverview] = useState<AlertOverview | null>(null);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [serverId, setServerId] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actingOn, setActingOn] = useState<number | null>(null);
  const inFlight = useRef(false);
  const limit = 20;

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (status) params.set("status", status);
      if (severity) params.set("severity", severity);
      if (serverId) params.set("serverId", serverId);
      const [list, counts] = await Promise.all([
        apiRequest<AlertsResponse>(`/alerts?${params.toString()}`),
        apiRequest<AlertOverview>("/alerts/overview"),
      ]);
      setAlerts(list.data);
      setTotal(list.total);
      setOverview(counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load alerts");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [page, serverId, severity, status]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 10_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    apiRequest<ServerResponse>("/servers?limit=100")
      .then((response) => setServers(response.data))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load servers");
      });
  }, []);

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value);
    setPage(1);
  }

  async function changeStatus(alert: AlertRow, action: "acknowledge" | "resolve") {
    setActingOn(alert.id);
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alerts/${alert.id}/${action}`, { method: "PATCH" });
      setSuccess(action === "acknowledge" ? "Incident acknowledged." : "Incident resolved.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update incident");
    } finally {
      setActingOn(null);
    }
  }

  const stats = [
    { label: "Active", value: overview?.active ?? 0, tone: "text-red-300" },
    { label: "Acknowledged", value: overview?.acknowledged ?? 0, tone: "text-yellow-300" },
    { label: "Resolved", value: overview?.resolved ?? 0, tone: "text-emerald-300" },
    { label: "All incidents", value: overview?.total ?? 0, tone: "text-white" },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Incident management</p>
        <h1 className="mt-1 text-3xl font-semibold">Alerts</h1>
        <p className="mt-2 text-sm text-slate-400">Review and manage threshold incidents. The list refreshes every 10 seconds.</p>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${stat.tone}`}>{overview ? stat.value : "—"}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-xs text-slate-400">
            Status
            <select
              value={status}
              onChange={(event) => updateFilter(setStatus, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Severity
            <select
              value={severity}
              onChange={(event) => updateFilter(setSeverity, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All severities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Server
            <select
              value={serverId}
              onChange={(event) => updateFilter(setServerId, event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All servers</option>
              {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-800">
        <AlertsTable
          alerts={alerts}
          loading={loading}
          canManage={canManage}
          actingOnId={actingOn}
          onAcknowledge={(alert) => void changeStatus(alert, "acknowledge")}
          onResolve={(alert) => void changeStatus(alert, "resolve")}
        />
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-sm text-slate-400">
          <span>{total} incidents</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / limit))}</span>
            <button
              type="button"
              disabled={page >= Math.ceil(total / limit)}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
