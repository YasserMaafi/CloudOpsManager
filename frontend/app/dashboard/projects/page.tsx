<<<<<<< HEAD
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface Team { id: number; name: string }
interface Project {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  team: Team;
  environments?: unknown[];
}

export default function ProjectsPage() {
  const { canManage } = useAuthenticatedRole();
  const [projects, setProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [teamId, setTeamId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const [projectRows, teamRows] = await Promise.all([
        apiRequest<Project[]>("/projects"),
        apiRequest<Team[]>("/teams"),
      ]);
      setProjects(projectRows);
      setTeams(teamRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load projects");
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
      const body = { name, description, teamId: Number(teamId) };
      if (editingId) {
        await apiRequest(`/projects/${editingId}`, { method: "PATCH", body: JSON.stringify(body) });
        setSuccess("Project updated");
      } else {
        await apiRequest("/projects", { method: "POST", body: JSON.stringify(body) });
        setSuccess("Project created");
      }
      setName("");
      setDescription("");
      setTeamId("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save project");
    }
  }

  async function removeProject(project: Project) {
    if (!window.confirm(`Delete ${project.name}?`)) return;
    try {
      await apiRequest(`/projects/${project.id}`, { method: "DELETE" });
      setSuccess("Project deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete project");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8"><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Projects</h1></div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {canManage && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-[1fr_2fr_1fr_auto_auto]">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Project name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <input value={description} onChange={(event) => setDescription(event.target.value)} required placeholder="Description" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <select value={teamId} onChange={(event) => setTeamId(event.target.value)} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="">Team</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">{editingId ? "Save" : "Create"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); setDescription(""); setTeamId(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading projects...</div> : projects.length === 0 ? <div className="p-10 text-center text-slate-400">No projects created yet.</div> : (
          <table className="w-full text-left"><thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Project</th><th className="px-5 py-4">Team</th><th className="px-5 py-4">Environments</th><th className="px-5 py-4">Created</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-slate-800">{projects.map((project) => <tr key={project.id} className="text-sm"><td className="px-5 py-4"><div className="font-medium">{project.name}</div><div className="mt-1 max-w-md truncate text-slate-500">{project.description}</div></td><td className="px-5 py-4 text-slate-400">{project.team?.name}</td><td className="px-5 py-4 text-slate-400">{project.environments?.length ?? 0}</td><td className="px-5 py-4 text-slate-400">{new Date(project.createdAt).toLocaleDateString()}</td>{canManage && <td className="px-5 py-4 text-right"><button onClick={() => { setEditingId(project.id); setName(project.name); setDescription(project.description); setTeamId(String(project.team.id)); }} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => void removeProject(project)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></td>}</tr>)}</tbody></table>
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

interface Team { id: number; name: string }
interface Project {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  team: Team;
  environments?: unknown[];
}

export default function ProjectsPage() {
  const { canManage } = useAuthenticatedRole();
  const [projects, setProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [teamId, setTeamId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const [projectRows, teamRows] = await Promise.all([
        apiRequest<Project[]>("/projects"),
        apiRequest<Team[]>("/teams"),
      ]);
      setProjects(projectRows);
      setTeams(teamRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load projects");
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
      const body = { name, description, teamId: Number(teamId) };
      if (editingId) {
        await apiRequest(`/projects/${editingId}`, { method: "PATCH", body: JSON.stringify(body) });
        setSuccess("Project updated");
      } else {
        await apiRequest("/projects", { method: "POST", body: JSON.stringify(body) });
        setSuccess("Project created");
      }
      setName("");
      setDescription("");
      setTeamId("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save project");
    }
  }

  async function removeProject(project: Project) {
    if (!window.confirm(`Delete ${project.name}?`)) return;
    try {
      await apiRequest(`/projects/${project.id}`, { method: "DELETE" });
      setSuccess("Project deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete project");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8"><p className="text-sm text-blue-300">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Projects</h1></div>
      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {canManage && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-[1fr_2fr_1fr_auto_auto]">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Project name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <input value={description} onChange={(event) => setDescription(event.target.value)} required placeholder="Description" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
          <select value={teamId} onChange={(event) => setTeamId(event.target.value)} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"><option value="">Team</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">{editingId ? "Save" : "Create"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); setDescription(""); setTeamId(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading projects...</div> : projects.length === 0 ? <div className="p-10 text-center text-slate-400">No projects created yet.</div> : (
          <table className="w-full text-left"><thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Project</th><th className="px-5 py-4">Team</th><th className="px-5 py-4">Environments</th><th className="px-5 py-4">Created</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-slate-800">{projects.map((project) => <tr key={project.id} className="text-sm"><td className="px-5 py-4"><div className="font-medium">{project.name}</div><div className="mt-1 max-w-md truncate text-slate-500">{project.description}</div></td><td className="px-5 py-4 text-slate-400">{project.team?.name}</td><td className="px-5 py-4 text-slate-400">{project.environments?.length ?? 0}</td><td className="px-5 py-4 text-slate-400">{new Date(project.createdAt).toLocaleDateString()}</td>{canManage && <td className="px-5 py-4 text-right"><button onClick={() => { setEditingId(project.id); setName(project.name); setDescription(project.description); setTeamId(String(project.team.id)); }} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => void removeProject(project)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></td>}</tr>)}</tbody></table>
        )}
      </div>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
