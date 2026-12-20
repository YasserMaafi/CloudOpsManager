<<<<<<< HEAD
"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { apiRequest } from "@/lib/api";

interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
  teamId: number | null;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    apiRequest<Profile>("/auth/me")
      .then((value) => {
        setProfile(value);
        setFullName(value.fullName ?? "");
        setEmail(value.email);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load profile"))
      .finally(() => setLoading(false));
  }, []);

  function saveProfileSync(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    void apiRequest<Profile>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({ fullName, email }),
    })
      .then((value) => {
        setProfile(value);
        setSuccess("Profile updated");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to update profile"));
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    void apiRequest("/auth/change-password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    })
      .then(() => {
        setCurrentPassword("");
        setNewPassword("");
        setSuccess("Password changed");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to change password"));
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Account</p>
        <h1 className="mt-1 text-3xl font-semibold">My profile</h1>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 p-8 text-center text-slate-400">Loading profile...</div>
      ) : profile ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={saveProfileSync} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="font-medium">Profile details</h2>
            <label className="block text-sm text-slate-400">Full name
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={150} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <label className="block text-sm text-slate-400">Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <div className="rounded-xl border border-slate-800 px-4 py-3 text-sm text-slate-400">Role: <span className="font-semibold text-slate-200">{profile.role}</span></div>
            <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Save profile</button>
          </form>
          <form onSubmit={changePassword} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="font-medium">Change password</h2>
            <label className="block text-sm text-slate-400">Current password
              <input type="password" minLength={8} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <label className="block text-sm text-slate-400">New password
              <input type="password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Change password</button>
          </form>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
=======
"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { apiRequest } from "@/lib/api";

interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  isActive: boolean;
  teamId: number | null;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    apiRequest<Profile>("/auth/me")
      .then((value) => {
        setProfile(value);
        setFullName(value.fullName ?? "");
        setEmail(value.email);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load profile"))
      .finally(() => setLoading(false));
  }, []);

  function saveProfileSync(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    void apiRequest<Profile>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({ fullName, email }),
    })
      .then((value) => {
        setProfile(value);
        setSuccess("Profile updated");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to update profile"));
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    void apiRequest("/auth/change-password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    })
      .then(() => {
        setCurrentPassword("");
        setNewPassword("");
        setSuccess("Password changed");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to change password"));
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm text-blue-300">Account</p>
        <h1 className="mt-1 text-3xl font-semibold">My profile</h1>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 p-8 text-center text-slate-400">Loading profile...</div>
      ) : profile ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={saveProfileSync} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="font-medium">Profile details</h2>
            <label className="block text-sm text-slate-400">Full name
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={150} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <label className="block text-sm text-slate-400">Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <div className="rounded-xl border border-slate-800 px-4 py-3 text-sm text-slate-400">Role: <span className="font-semibold text-slate-200">{profile.role}</span></div>
            <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Save profile</button>
          </form>
          <form onSubmit={changePassword} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="font-medium">Change password</h2>
            <label className="block text-sm text-slate-400">Current password
              <input type="password" minLength={8} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <label className="block text-sm text-slate-400">New password
              <input type="password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white" />
            </label>
            <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">Change password</button>
          </form>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
>>>>>>> origin/main
