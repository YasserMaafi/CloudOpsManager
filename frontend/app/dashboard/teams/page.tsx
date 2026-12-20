<<<<<<< HEAD
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface Team {
  id: number;
  name: string;
  members?: { id: string }[];
  projects?: { id: number }[];
}

interface UserOption {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
}

export default function TeamsPage() {
  const { canManage } = useAuthenticatedRole();
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [memberTeamId, setMemberTeamId] = useState<number | null>(null);
  const [memberUserId, setMemberUserId] = useState("");
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      setTeams(await apiRequest<Team[]>("/teams"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load teams");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  useEffect(() => {
    if (!canManage) return;
    apiRequest<{ items: UserOption[] }>("/users?limit=100")
      .then((result) => setUsers(result.items.filter((user) => user.isActive)))
      .catch(() => setUsers([]));
  }, [canManage]);

  async function saveTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await apiRequest(`/teams/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ name }),
        });
        setSuccess("Team updated");
      } else {
        await apiRequest("/teams", {
          method: "POST",
          body: JSON.stringify({ name }),
        });
        setSuccess("Team created");
      }
      setName("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save team");
    }
  }

  async function removeTeam(team: Team) {
    if (!window.confirm(`Delete ${team.name}?`)) return;
    try {
      await apiRequest(`/teams/${team.id}`, { method: "DELETE" });
      setSuccess("Team deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete team");
    }
  }

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberTeamId) return;
    try {
      await apiRequest(`/teams/${memberTeamId}/members/${memberUserId}`, {
        method: "POST",
      });
      setSuccess("Team member added");
      setMemberUserId("");
      setMemberTeamId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add member");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-blue-300">Infrastructure</p>
          <h1 className="mt-1 text-3xl font-semibold">Teams</h1>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

      {canManage && (
        <form onSubmit={saveTeam} className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Team name" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500" />
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{editingId ? "Save changes" : "Create team"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}

      {memberTeamId && (
        <form onSubmit={addMember} className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row">
            <select value={memberUserId} onChange={(event) => setMemberUserId(event.target.value)} required className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none">
              <option value="">Select an active user</option>
              {users.map((user) => <option key={user.id} value={user.id}>{user.fullName ? `${user.fullName} (${user.email})` : user.email}</option>)}
            </select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">Add member</button>
          <button type="button" onClick={() => setMemberTeamId(null)} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading teams...</div>
        ) : teams.length === 0 ? (
          <div className="p-10 text-center text-slate-400">No teams created yet.</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Team</th><th className="px-5 py-4">Members</th><th className="px-5 py-4">Projects</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
            <tbody className="divide-y divide-slate-800">{teams.map((team) => (
              <tr key={team.id} className="text-sm">
                <td className="px-5 py-4 font-medium">{team.name}</td>
                <td className="px-5 py-4 text-slate-400">{team.members?.length ?? 0}</td>
                <td className="px-5 py-4 text-slate-400">{team.projects?.length ?? 0}</td>
                {canManage && <td className="px-5 py-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => { setEditingId(team.id); setName(team.name); }} className="rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => setMemberTeamId(team.id)} className="rounded-lg border border-slate-700 px-3 py-2">Members</button><button onClick={() => void removeTeam(team)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></div></td>}
              </tr>
            ))}</tbody>
          </table>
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

interface Team {
  id: number;
  name: string;
  members?: { id: string }[];
  projects?: { id: number }[];
}

interface UserOption {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
}

export default function TeamsPage() {
  const { canManage } = useAuthenticatedRole();
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [memberTeamId, setMemberTeamId] = useState<number | null>(null);
  const [memberUserId, setMemberUserId] = useState("");
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      setTeams(await apiRequest<Team[]>("/teams"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load teams");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  useEffect(() => {
    if (!canManage) return;
    apiRequest<{ items: UserOption[] }>("/users?limit=100")
      .then((result) => setUsers(result.items.filter((user) => user.isActive)))
      .catch(() => setUsers([]));
  }, [canManage]);

  async function saveTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await apiRequest(`/teams/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ name }),
        });
        setSuccess("Team updated");
      } else {
        await apiRequest("/teams", {
          method: "POST",
          body: JSON.stringify({ name }),
        });
        setSuccess("Team created");
      }
      setName("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save team");
    }
  }

  async function removeTeam(team: Team) {
    if (!window.confirm(`Delete ${team.name}?`)) return;
    try {
      await apiRequest(`/teams/${team.id}`, { method: "DELETE" });
      setSuccess("Team deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete team");
    }
  }

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberTeamId) return;
    try {
      await apiRequest(`/teams/${memberTeamId}/members/${memberUserId}`, {
        method: "POST",
      });
      setSuccess("Team member added");
      setMemberUserId("");
      setMemberTeamId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add member");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-blue-300">Infrastructure</p>
          <h1 className="mt-1 text-3xl font-semibold">Teams</h1>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

      {canManage && (
        <form onSubmit={saveTeam} className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row">
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Team name" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500" />
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{editingId ? "Save changes" : "Create team"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(""); }} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>}
        </form>
      )}

      {memberTeamId && (
        <form onSubmit={addMember} className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row">
            <select value={memberUserId} onChange={(event) => setMemberUserId(event.target.value)} required className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none">
              <option value="">Select an active user</option>
              {users.map((user) => <option key={user.id} value={user.id}>{user.fullName ? `${user.fullName} (${user.email})` : user.email}</option>)}
            </select>
          <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">Add member</button>
          <button type="button" onClick={() => setMemberTeamId(null)} className="rounded-xl border border-slate-700 px-4 py-3 text-sm">Cancel</button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading teams...</div>
        ) : teams.length === 0 ? (
          <div className="p-10 text-center text-slate-400">No teams created yet.</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Team</th><th className="px-5 py-4">Members</th><th className="px-5 py-4">Projects</th>{canManage && <th className="px-5 py-4 text-right">Actions</th>}</tr></thead>
            <tbody className="divide-y divide-slate-800">{teams.map((team) => (
              <tr key={team.id} className="text-sm">
                <td className="px-5 py-4 font-medium">{team.name}</td>
                <td className="px-5 py-4 text-slate-400">{team.members?.length ?? 0}</td>
                <td className="px-5 py-4 text-slate-400">{team.projects?.length ?? 0}</td>
                {canManage && <td className="px-5 py-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => { setEditingId(team.id); setName(team.name); }} className="rounded-lg border border-slate-700 px-3 py-2">Edit</button><button onClick={() => setMemberTeamId(team.id)} className="rounded-lg border border-slate-700 px-3 py-2">Members</button><button onClick={() => void removeTeam(team)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button></div></td>}
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
