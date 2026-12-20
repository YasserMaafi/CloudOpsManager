<<<<<<< HEAD
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface Project { id: number; name: string }
interface EnvironmentRow {
  id: number;
  name: string;
  type: "DEVELOPMENT" | "STAGING" | "PRODUCTION";
  project: Project;
}

export default function EnvironmentsPage() {
  const { canManage } = useAuthenticatedRole();
  const [rows, setRows] = useState<EnvironmentRow[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("DEVELOPMENT");
  const [projectId, setProjectId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const [environmentRows, projectRows] = await Promise.all([
        apiRequest<EnvironmentRow[]>("/environments"),
        apiRequest<Project[]>("/projects"),
      ]);
      setRows(environmentRows);
      setProjects(projectRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load environments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      const body = { name, type, projectId: Number(projectId) };
      if (editingId) {
        await apiRequest(`/environments/${editingId}`, { method: "PATCH", body: JSON.stringify(body) });
        setSuccess("Environment updated");
      } else {
        await apiRequest("/environments", { method: "POST", body: JSON.stringify(body) });
        setSuccess("Environment created");
      }
      setName("");
      setType("DEVELOPMENT");
      setProjectId("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save environment");
    }
  }

  async function removeEnvironment(row: EnvironmentRow) {
    if (!window.confirm(`Delete ${row.name}?`)) return;
    try {
      await apiRequest(`/environments/${row.id}`, { method: "DELETE" });
      setSuccess("Environment deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete environment");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8"><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Environments</h1></div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {canManage && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Environment name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <select value={type} onChange={(event) => setType(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="DEVELOPMENT">Development</option><option value="STAGING">Staging</option><option value="PRODUCTION">Production</option></select>
          <select value={projectId} onChange={(event) => setProjectId(event.target.value)} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="">Project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">{editingId ? "Save" : "Create"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); setType("DEVELOPMENT"); setProjectId(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading environments...</div> : rows.length === 0 ? <div className="p-10 text-center text-slate-400">No environments created yet.</div> : (
          <table className="w-full text-left"><thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Environment</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Project</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-slate-800">{rows.map((row) => <tr key={row.id} className="text-sm"><td className="px-5 py-4 font-medium">{row.name}</td><td className="px-5 py-4"><span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">{row.type}</span></td><td className="px-5 py-4 text-slate-400">{row.project?.name}</td>{canManage && <td className="px-5 py-4 text-right"><button onClick={() => { setEditingId(row.id); setName(row.name); setType(row.type); setProjectId(String(row.project.id)); }} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => void removeEnvironment(row)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></td>}</tr>)}</tbody></table>
        )}
      </div>
    </DashboardLayout>
  );
}
=======
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface Project { id: number; name: string }
interface EnvironmentRow {
  id: number;
  name: string;
  type: "DEVELOPMENT" | "STAGING" | "PRODUCTION";
  project: Project;
}

export default function EnvironmentsPage() {
  const { canManage } = useAuthenticatedRole();
  const [rows, setRows] = useState<EnvironmentRow[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("DEVELOPMENT");
  const [projectId, setProjectId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const [environmentRows, projectRows] = await Promise.all([
        apiRequest<EnvironmentRow[]>("/environments"),
        apiRequest<Project[]>("/projects"),
      ]);
      setRows(environmentRows);
      setProjects(projectRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load environments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      const body = { name, type, projectId: Number(projectId) };
      if (editingId) {
        await apiRequest(`/environments/${editingId}`, { method: "PATCH", body: JSON.stringify(body) });
        setSuccess("Environment updated");
      } else {
        await apiRequest("/environments", { method: "POST", body: JSON.stringify(body) });
        setSuccess("Environment created");
      }
      setName("");
      setType("DEVELOPMENT");
      setProjectId("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save environment");
    }
  }

  async function removeEnvironment(row: EnvironmentRow) {
    if (!window.confirm(`Delete ${row.name}?`)) return;
    try {
      await apiRequest(`/environments/${row.id}`, { method: "DELETE" });
      setSuccess("Environment deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete environment");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8"><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Environments</h1></div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {canManage && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Environment name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <select value={type} onChange={(event) => setType(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="DEVELOPMENT">Development</option><option value="STAGING">Staging</option><option value="PRODUCTION">Production</option></select>
          <select value={projectId} onChange={(event) => setProjectId(event.target.value)} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="">Project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">{editingId ? "Save" : "Create"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); setType("DEVELOPMENT"); setProjectId(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading environments...</div> : rows.length === 0 ? <div className="p-10 text-center text-slate-400">No environments created yet.</div> : (
          <table className="w-full text-left"><thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Environment</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Project</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-slate-800">{rows.map((row) => <tr key={row.id} className="text-sm"><td className="px-5 py-4 font-medium">{row.name}</td><td className="px-5 py-4"><span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">{row.type}</span></td><td className="px-5 py-4 text-slate-400">{row.project?.name}</td>{canManage && <td className="px-5 py-4 text-right"><button onClick={() => { setEditingId(row.id); setName(row.name); setType(row.type); setProjectId(String(row.project.id)); }} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => void removeEnvironment(row)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></td>}</tr>)}</tbody></table>
        )}
      </div>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
