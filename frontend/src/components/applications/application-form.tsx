<<<<<<< HEAD
"use client";

import { FormEvent, useState } from "react";

export interface ApplicationFormValues {
  name: string;
  version: string;
  status: string;
  serverId: number;
  environmentId: number;
}

interface ServerOption {
  id: number;
  name: string;
  projectId: number;
}

interface EnvironmentOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}

export function ApplicationForm({
  initial,
  servers,
  environments,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: Partial<ApplicationFormValues>;
  servers: ServerOption[];
  environments: EnvironmentOption[];
  onSubmit: (values: ApplicationFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [values, setValues] = useState<ApplicationFormValues>({
    name: "",
    version: "",
    status: "STOPPED",
    serverId: 0,
    environmentId: 0,
    ...initial,
  });
  const [error, setError] = useState("");

  const selectedServer = servers.find((server) => server.id === values.serverId);
  const compatibleEnvironments = selectedServer
    ? environments.filter((environment) =>
        environment.projectId === selectedServer.projectId ||
        environment.project?.id === selectedServer.projectId,
      )
    : [];

  function update<K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "serverId") {
        next.environmentId = 0;
      }
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (values.serverId <= 0 || values.environmentId <= 0) {
      setError("Select a server and a compatible environment.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save application");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:grid-cols-2">
      {error && <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      <input value={values.name} onChange={(event) => update("name", event.target.value)} required minLength={2} placeholder="Application name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input value={values.version} onChange={(event) => update("version", event.target.value)} required placeholder="Version" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.status} onChange={(event) => update("status", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="DEPLOYING">Deploying</option>
        <option value="ERROR">Error</option>
      </select>
      <select value={values.serverId} onChange={(event) => update("serverId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value={0}>Select server</option>
        {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
      </select>
      <select value={values.environmentId} onChange={(event) => update("environmentId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 md:col-span-2">
        <option value={0}>{selectedServer ? "Select compatible environment" : "Select a server first"}</option>
        {compatibleEnvironments.map((environment) => <option key={environment.id} value={environment.id}>{environment.name}</option>)}
      </select>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{submitLabel}</button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">Cancel</button>
      </div>
    </form>
  );
}
=======
"use client";

import { FormEvent, useState } from "react";

export interface ApplicationFormValues {
  name: string;
  version: string;
  status: string;
  serverId: number;
  environmentId: number;
}

interface ServerOption {
  id: number;
  name: string;
  projectId: number;
}

interface EnvironmentOption {
  id: number;
  name: string;
  projectId: number;
  project?: { id: number; name: string };
}

export function ApplicationForm({
  initial,
  servers,
  environments,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: Partial<ApplicationFormValues>;
  servers: ServerOption[];
  environments: EnvironmentOption[];
  onSubmit: (values: ApplicationFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [values, setValues] = useState<ApplicationFormValues>({
    name: "",
    version: "",
    status: "STOPPED",
    serverId: 0,
    environmentId: 0,
    ...initial,
  });
  const [error, setError] = useState("");

  const selectedServer = servers.find((server) => server.id === values.serverId);
  const compatibleEnvironments = selectedServer
    ? environments.filter((environment) =>
        environment.projectId === selectedServer.projectId ||
        environment.project?.id === selectedServer.projectId,
      )
    : [];

  function update<K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "serverId") {
        next.environmentId = 0;
      }
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (values.serverId <= 0 || values.environmentId <= 0) {
      setError("Select a server and a compatible environment.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save application");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:grid-cols-2">
      {error && <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      <input value={values.name} onChange={(event) => update("name", event.target.value)} required minLength={2} placeholder="Application name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input value={values.version} onChange={(event) => update("version", event.target.value)} required placeholder="Version" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.status} onChange={(event) => update("status", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="DEPLOYING">Deploying</option>
        <option value="ERROR">Error</option>
      </select>
      <select value={values.serverId} onChange={(event) => update("serverId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value={0}>Select server</option>
        {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
      </select>
      <select value={values.environmentId} onChange={(event) => update("environmentId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 md:col-span-2">
        <option value={0}>{selectedServer ? "Select compatible environment" : "Select a server first"}</option>
        {compatibleEnvironments.map((environment) => <option key={environment.id} value={environment.id}>{environment.name}</option>)}
      </select>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{submitLabel}</button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">Cancel</button>
      </div>
    </form>
  );
}
>>>>>>> origin/main
