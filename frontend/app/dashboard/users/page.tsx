<<<<<<< HEAD
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface UserRow {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
  teamId: number | null;
}

interface UserList {
  items: UserRow[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export default function UsersPage() {
  const { profile } = useAuthenticatedRole();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [createRole, setCreateRole] = useState("VIEWER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (role) params.set("role", role);
      const result = await apiRequest<UserList>(`/users?${params.toString()}`);
      setUsers(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users");
    } finally {
      setLoading(false);
    }
  }, [role, search]);

  useEffect(() => {
    if (profile?.role !== "ADMIN") return;
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load, profile?.role]);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await apiRequest("/users", {
        method: "POST",
        body: JSON.stringify({ email, password, fullName: fullName || undefined, role: createRole }),
      });
      setEmail("");
      setPassword("");
      setFullName("");
      setCreateRole("VIEWER");
      setSuccess("User created");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create user");
    }
  }

  async function changeRole(user: UserRow, nextRole: UserRow["role"]) {
    try {
      await apiRequest(`/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      setSuccess("User role updated");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update role");
    }
  }

  async function deactivate(user: UserRow) {
    if (!window.confirm(`Deactivate ${user.email}?`)) return;
    try {
      await apiRequest(`/users/${user.id}`, { method: "DELETE" });
      setSuccess("User deactivated");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to deactivate user");
    }
  }

  if (profile && profile.role !== "ADMIN") {
    return <DashboardLayout><div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-red-300">Administrator access required.</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Administration</p>
        <h1 className="mt-1 text-3xl font-semibold">Users</h1>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <form onSubmit={createUser} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-5">
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Email" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Password" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <select value={createRole} onChange={(event) => setCreateRole(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
          <option value="VIEWER">VIEWER</option><option value="DEVOPS">DEVOPS</option><option value="ADMIN">ADMIN</option>
        </select>
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">Create user</button>
      </form>
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
        <select value={role} onChange={(event) => setRole(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5"><option value="">All roles</option><option>ADMIN</option><option>DEVOPS</option><option>VIEWER</option></select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading users...</div> : users.length === 0 ? <div className="p-10 text-center text-slate-400">No users found.</div> : (
          <table className="w-full text-left">
            <thead className="bg-slate-900/70 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-800">{users.map((user) => <tr key={user.id} className="text-sm"><td className="px-5 py-4"><p className="font-medium">{user.fullName || user.email}</p><p className="text-xs text-slate-500">{user.email}</p></td><td className="px-5 py-4"><select value={user.role} onChange={(event) => void changeRole(user, event.target.value as UserRow["role"])} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"><option>ADMIN</option><option>DEVOPS</option><option>VIEWER</option></select></td><td className="px-5 py-4"><span className={user.isActive ? "text-emerald-300" : "text-red-300"}>{user.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4 text-right">{user.isActive && <button onClick={() => void deactivate(user)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Deactivate</button>}</td></tr>)}</tbody>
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

interface UserRow {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
  teamId: number | null;
}

interface UserList {
  items: UserRow[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export default function UsersPage() {
  const { profile } = useAuthenticatedRole();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [createRole, setCreateRole] = useState("VIEWER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (role) params.set("role", role);
      const result = await apiRequest<UserList>(`/users?${params.toString()}`);
      setUsers(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users");
    } finally {
      setLoading(false);
    }
  }, [role, search]);

  useEffect(() => {
    if (profile?.role !== "ADMIN") return;
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load, profile?.role]);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await apiRequest("/users", {
        method: "POST",
        body: JSON.stringify({ email, password, fullName: fullName || undefined, role: createRole }),
      });
      setEmail("");
      setPassword("");
      setFullName("");
      setCreateRole("VIEWER");
      setSuccess("User created");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create user");
    }
  }

  async function changeRole(user: UserRow, nextRole: UserRow["role"]) {
    try {
      await apiRequest(`/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      setSuccess("User role updated");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update role");
    }
  }

  async function deactivate(user: UserRow) {
    if (!window.confirm(`Deactivate ${user.email}?`)) return;
    try {
      await apiRequest(`/users/${user.id}`, { method: "DELETE" });
      setSuccess("User deactivated");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to deactivate user");
    }
  }

  if (profile && profile.role !== "ADMIN") {
    return <DashboardLayout><div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-red-300">Administrator access required.</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Administration</p>
        <h1 className="mt-1 text-3xl font-semibold">Users</h1>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      <form onSubmit={createUser} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-5">
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Email" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Password" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
        <select value={createRole} onChange={(event) => setCreateRole(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
          <option value="VIEWER">VIEWER</option><option value="DEVOPS">DEVOPS</option><option value="ADMIN">ADMIN</option>
        </select>
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold">Create user</button>
      </form>
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
        <select value={role} onChange={(event) => setRole(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5"><option value="">All roles</option><option>ADMIN</option><option>DEVOPS</option><option>VIEWER</option></select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        {loading ? <div className="p-8 text-center text-slate-400">Loading users...</div> : users.length === 0 ? <div className="p-10 text-center text-slate-400">No users found.</div> : (
          <table className="w-full text-left">
            <thead className="bg-slate-900/70 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-800">{users.map((user) => <tr key={user.id} className="text-sm"><td className="px-5 py-4"><p className="font-medium">{user.fullName || user.email}</p><p className="text-xs text-slate-500">{user.email}</p></td><td className="px-5 py-4"><select value={user.role} onChange={(event) => void changeRole(user, event.target.value as UserRow["role"])} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"><option>ADMIN</option><option>DEVOPS</option><option>VIEWER</option></select></td><td className="px-5 py-4"><span className={user.isActive ? "text-emerald-300" : "text-red-300"}>{user.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4 text-right">{user.isActive && <button onClick={() => void deactivate(user)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Deactivate</button>}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
