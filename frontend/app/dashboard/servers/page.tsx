<<<<<<< HEAD
"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ServerDetails } from "@/components/servers/server-details";
import { ServerFilters } from "@/components/servers/server-filters";
import { ServerForm, ServerFormValues } from "@/components/servers/server-form";
import { ServerStats } from "@/components/servers/server-stats";
import { ServerRow, ServersTable } from "@/components/servers/server-table";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface ProjectRow { id: number; name: string }
interface ServerListResponse {
  data: ServerRow[];
  total: number;
  page: number;
  limit: number;
}

export default function ServersPage() {
  const { canManage } = useAuthenticatedRole();
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const [status, setStatus] = useState("");
  const [projectId, setProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ServerRow | null>(null);
  const [details, setDetails] = useState<ServerRow | null>(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (provider) params.set("provider", provider);
      if (status) params.set("status", status);
      if (projectId) params.set("projectId", projectId);
      params.set("limit", "100");
      const [response, projectRows] = await Promise.all([
        apiRequest<ServerListResponse>(`/servers?${params.toString()}`),
        apiRequest<ProjectRow[]>("/projects"),
      ]);
      setServers(response.data);
      setProjects(projectRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load servers");
    } finally {
      setLoading(false);
    }
  }, [search, provider, status, projectId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function saveServer(values: ServerFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/servers/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Server updated");
    } else {
      await apiRequest("/servers", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Server created");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteServer(server: ServerRow) {
    if (!window.confirm(`Delete ${server.name}?`)) return;
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/servers/${server.id}`, { method: "DELETE" });
      setSuccess("Server deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete server");
    }
  }

  const running = servers.filter((server) => server.status === "RUNNING").length;
  const stopped = servers.filter((server) => server.status === "STOPPED").length;
  const maintenance = servers.filter((server) => server.status === "MAINTENANCE").length;

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Servers</h1></div>
        {canManage && (
          <button type="button" onClick={() => { setEditing(null); setShowForm(true); }} className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Create server</button>
        )}
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

      <ServerStats total={servers.length} running={running} stopped={stopped} maintenance={maintenance} />

      <div className="mt-6 space-y-4">
        <ServerFilters
          search={search}
          provider={provider}
          status={status}
          projectId={projectId}
          projects={projects}
          onSearchChange={setSearch}
          onProviderChange={setProvider}
          onStatusChange={setStatus}
          onProjectChange={setProjectId}
        />
        {showForm && (
          <ServerForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              provider: editing.provider,
              region: editing.region,
              cpu: editing.cpu,
              ram: editing.ram,
              storage: editing.storage,
              ip: editing.ip,
              status: editing.status,
              projectId: editing.project?.id,
            } : undefined}
            projects={projects}
            onSubmit={saveServer}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            submitLabel={editing ? "Save changes" : "Create server"}
          />
        )}
        <div className="overflow-hidden rounded-2xl border border-slate-800">
          <ServersTable
            servers={servers}
            loading={loading}
            canManage={canManage}
            onDetails={setDetails}
            onEdit={(server) => { setEditing(server); setShowForm(true); }}
            onDelete={(server) => void deleteServer(server)}
          />
        </div>
      </div>
      {details && <ServerDetails server={details} onClose={() => setDetails(null)} />}
    </DashboardLayout>
  );
}
=======
"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ServerDetails } from "@/components/servers/server-details";
import { ServerFilters } from "@/components/servers/server-filters";
import { ServerForm, ServerFormValues } from "@/components/servers/server-form";
import { ServerStats } from "@/components/servers/server-stats";
import { ServerRow, ServersTable } from "@/components/servers/server-table";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface ProjectRow { id: number; name: string }
interface ServerListResponse {
  data: ServerRow[];
  total: number;
  page: number;
  limit: number;
}

export default function ServersPage() {
  const { canManage } = useAuthenticatedRole();
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const [status, setStatus] = useState("");
  const [projectId, setProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ServerRow | null>(null);
  const [details, setDetails] = useState<ServerRow | null>(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (provider) params.set("provider", provider);
      if (status) params.set("status", status);
      if (projectId) params.set("projectId", projectId);
      params.set("limit", "100");
      const [response, projectRows] = await Promise.all([
        apiRequest<ServerListResponse>(`/servers?${params.toString()}`),
        apiRequest<ProjectRow[]>("/projects"),
      ]);
      setServers(response.data);
      setProjects(projectRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load servers");
    } finally {
      setLoading(false);
    }
  }, [search, provider, status, projectId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function saveServer(values: ServerFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/servers/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Server updated");
    } else {
      await apiRequest("/servers", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Server created");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteServer(server: ServerRow) {
    if (!window.confirm(`Delete ${server.name}?`)) return;
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/servers/${server.id}`, { method: "DELETE" });
      setSuccess("Server deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete server");
    }
  }

  const running = servers.filter((server) => server.status === "RUNNING").length;
  const stopped = servers.filter((server) => server.status === "STOPPED").length;
  const maintenance = servers.filter((server) => server.status === "MAINTENANCE").length;

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Servers</h1></div>
        {canManage && (
          <button type="button" onClick={() => { setEditing(null); setShowForm(true); }} className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Create server</button>
        )}
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

      <ServerStats total={servers.length} running={running} stopped={stopped} maintenance={maintenance} />

      <div className="mt-6 space-y-4">
        <ServerFilters
          search={search}
          provider={provider}
          status={status}
          projectId={projectId}
          projects={projects}
          onSearchChange={setSearch}
          onProviderChange={setProvider}
          onStatusChange={setStatus}
          onProjectChange={setProjectId}
        />
        {showForm && (
          <ServerForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              provider: editing.provider,
              region: editing.region,
              cpu: editing.cpu,
              ram: editing.ram,
              storage: editing.storage,
              ip: editing.ip,
              status: editing.status,
              projectId: editing.project?.id,
            } : undefined}
            projects={projects}
            onSubmit={saveServer}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            submitLabel={editing ? "Save changes" : "Create server"}
          />
        )}
        <div className="overflow-hidden rounded-2xl border border-slate-800">
          <ServersTable
            servers={servers}
            loading={loading}
            canManage={canManage}
            onDetails={setDetails}
            onEdit={(server) => { setEditing(server); setShowForm(true); }}
            onDelete={(server) => void deleteServer(server)}
          />
        </div>
      </div>
      {details && <ServerDetails server={details} onClose={() => setDetails(null)} />}
    </DashboardLayout>
  );
}
>>>>>>> origin/main
