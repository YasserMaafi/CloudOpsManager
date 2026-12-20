<<<<<<< HEAD
"use client";

import { useCallback, useEffect, useState } from "react";
import { ApplicationDetails } from "@/components/applications/application-details";
import { ApplicationFilters } from "@/components/applications/application-filters";
import { ApplicationForm, ApplicationFormValues } from "@/components/applications/application-form";
import { ApplicationStats } from "@/components/applications/application-stats";
import { ApplicationRow, ApplicationsTable } from "@/components/applications/applications-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface ServerOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}
interface EnvironmentOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}
interface ApplicationListResponse {
  data: ApplicationRow[];
  total: number;
  page: number;
  limit: number;
}
interface ServerListResponse {
  data: ServerOption[];
  total: number;
}

export default function ApplicationsPage() {
  const { canManage } = useAuthenticatedRole();
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [environments, setEnvironments] = useState<EnvironmentOption[]>([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [serverId, setServerId] = useState("");
  const [environmentId, setEnvironmentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ApplicationRow | null>(null);
  const [details, setDetails] = useState<ApplicationRow | null>(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (name) params.set("name", name);
      if (status) params.set("status", status);
      if (serverId) params.set("serverId", serverId);
      if (environmentId) params.set("environmentId", environmentId);
      params.set("limit", "100");
      const [applicationResponse, serverResponse, environmentRows] = await Promise.all([
        apiRequest<ApplicationListResponse>(`/applications?${params.toString()}`),
        apiRequest<ServerListResponse>("/servers?limit=100"),
        apiRequest<EnvironmentOption[]>("/environments"),
      ]);
      setApplications(applicationResponse.data);
      setServers(serverResponse.data.map((server) => ({
        ...server,
        projectId: server.projectId ?? server.project?.id ?? 0,
      })));
      setEnvironments(environmentRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load applications");
    } finally {
      setLoading(false);
    }
  }, [name, status, serverId, environmentId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function saveApplication(values: ApplicationFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/applications/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Application updated");
    } else {
      await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Application created");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteApplication(application: ApplicationRow) {
    if (!window.confirm(`Delete ${application.name}?`)) return;
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/applications/${application.id}`, { method: "DELETE" });
      setSuccess("Application deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete application");
    }
  }

  const running = applications.filter((application) => application.status === "RUNNING").length;
  const stopped = applications.filter((application) => application.status === "STOPPED").length;
  const errors = applications.filter((application) => application.status === "ERROR").length;

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Applications</h1></div>
        {canManage && <button type="button" onClick={() => { setEditing(null); setShowForm(true); }} className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Create application</button>}
      </div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <ApplicationStats total={applications.length} running={running} stopped={stopped} errors={errors} />
      <div className="mt-6 space-y-4">
        <ApplicationFilters
          name={name}
          status={status}
          serverId={serverId}
          environmentId={environmentId}
          servers={servers}
          environments={environments}
          onNameChange={setName}
          onStatusChange={setStatus}
          onServerChange={setServerId}
          onEnvironmentChange={setEnvironmentId}
        />
        {showForm && (
          <ApplicationForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              version: editing.version,
              status: editing.status,
              serverId: editing.serverId,
              environmentId: editing.environmentId,
            } : undefined}
            servers={servers}
            environments={environments}
            onSubmit={saveApplication}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            submitLabel={editing ? "Save changes" : "Create application"}
          />
        )}
        <div className="overflow-hidden rounded-2xl border border-slate-800">
          <ApplicationsTable
            applications={applications}
            loading={loading}
            canManage={canManage}
            onDetails={setDetails}
            onEdit={(application) => { setEditing(application); setShowForm(true); }}
            onDelete={(application) => void deleteApplication(application)}
          />
        </div>
      </div>
      {details && <ApplicationDetails application={details} onClose={() => setDetails(null)} />}
    </DashboardLayout>
  );
}
=======
"use client";

import { useCallback, useEffect, useState } from "react";
import { ApplicationDetails } from "@/components/applications/application-details";
import { ApplicationFilters } from "@/components/applications/application-filters";
import { ApplicationForm, ApplicationFormValues } from "@/components/applications/application-form";
import { ApplicationStats } from "@/components/applications/application-stats";
import { ApplicationRow, ApplicationsTable } from "@/components/applications/applications-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface ServerOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}
interface EnvironmentOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}
interface ApplicationListResponse {
  data: ApplicationRow[];
  total: number;
  page: number;
  limit: number;
}
interface ServerListResponse {
  data: ServerOption[];
  total: number;
}

export default function ApplicationsPage() {
  const { canManage } = useAuthenticatedRole();
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [environments, setEnvironments] = useState<EnvironmentOption[]>([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [serverId, setServerId] = useState("");
  const [environmentId, setEnvironmentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ApplicationRow | null>(null);
  const [details, setDetails] = useState<ApplicationRow | null>(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (name) params.set("name", name);
      if (status) params.set("status", status);
      if (serverId) params.set("serverId", serverId);
      if (environmentId) params.set("environmentId", environmentId);
      params.set("limit", "100");
      const [applicationResponse, serverResponse, environmentRows] = await Promise.all([
        apiRequest<ApplicationListResponse>(`/applications?${params.toString()}`),
        apiRequest<ServerListResponse>("/servers?limit=100"),
        apiRequest<EnvironmentOption[]>("/environments"),
      ]);
      setApplications(applicationResponse.data);
      setServers(serverResponse.data.map((server) => ({
        ...server,
        projectId: server.projectId ?? server.project?.id ?? 0,
      })));
      setEnvironments(environmentRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load applications");
    } finally {
      setLoading(false);
    }
  }, [name, status, serverId, environmentId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function saveApplication(values: ApplicationFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/applications/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Application updated");
    } else {
      await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Application created");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteApplication(application: ApplicationRow) {
    if (!window.confirm(`Delete ${application.name}?`)) return;
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/applications/${application.id}`, { method: "DELETE" });
      setSuccess("Application deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete application");
    }
  }

  const running = applications.filter((application) => application.status === "RUNNING").length;
  const stopped = applications.filter((application) => application.status === "STOPPED").length;
  const errors = applications.filter((application) => application.status === "ERROR").length;

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Applications</h1></div>
        {canManage && <button type="button" onClick={() => { setEditing(null); setShowForm(true); }} className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Create application</button>}
      </div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <ApplicationStats total={applications.length} running={running} stopped={stopped} errors={errors} />
      <div className="mt-6 space-y-4">
        <ApplicationFilters
          name={name}
          status={status}
          serverId={serverId}
          environmentId={environmentId}
          servers={servers}
          environments={environments}
          onNameChange={setName}
          onStatusChange={setStatus}
          onServerChange={setServerId}
          onEnvironmentChange={setEnvironmentId}
        />
        {showForm && (
          <ApplicationForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              version: editing.version,
              status: editing.status,
              serverId: editing.serverId,
              environmentId: editing.environmentId,
            } : undefined}
            servers={servers}
            environments={environments}
            onSubmit={saveApplication}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            submitLabel={editing ? "Save changes" : "Create application"}
          />
        )}
        <div className="overflow-hidden rounded-2xl border border-slate-800">
          <ApplicationsTable
            applications={applications}
            loading={loading}
            canManage={canManage}
            onDetails={setDetails}
            onEdit={(application) => { setEditing(application); setShowForm(true); }}
            onDelete={(application) => void deleteApplication(application)}
          />
        </div>
      </div>
      {details && <ApplicationDetails application={details} onClose={() => setDetails(null)} />}
    </DashboardLayout>
  );
}
>>>>>>> origin/main
