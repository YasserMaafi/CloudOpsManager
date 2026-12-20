<<<<<<< HEAD
"use client";

import { FormEvent, useState } from "react";

export interface ServerFormValues {
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ram: number;
  storage: number;
  ip: string;
  status: string;
  projectId: number;
}

export interface ServerFormProps {
  initial?: Partial<ServerFormValues>;
  projects: Array<{ id: number; name: string }>;
  onSubmit: (values: ServerFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

const blankValues: ServerFormValues = {
  name: "",
  provider: "AWS",
  region: "",
  cpu: 1,
  ram: 1,
  storage: 20,
  ip: "",
  status: "RUNNING",
  projectId: 0,
};

export function ServerForm({
  initial,
  projects,
  onSubmit,
  onCancel,
  submitLabel,
}: ServerFormProps) {
  const [values, setValues] = useState<ServerFormValues>({
    ...blankValues,
    ...initial,
  });
  const [error, setError] = useState("");

  function update<K extends keyof ServerFormValues>(
    key: K,
    value: ServerFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/.test(values.ip)) {
      setError("Enter a valid IPv4 address.");
      return;
    }
    if (values.projectId <= 0) {
      setError("Select a project.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save server");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:grid-cols-2"
    >
      {error && (
        <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <input value={values.name} onChange={(event) => update("name", event.target.value)} required minLength={2} placeholder="Server name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.provider} onChange={(event) => update("provider", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        {["AWS", "OVH", "AZURE", "GOOGLE_CLOUD", "DIGITAL_OCEAN", "OTHER"].map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <input value={values.region} onChange={(event) => update("region", event.target.value)} required placeholder="Region" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.projectId} onChange={(event) => update("projectId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value={0}>Select project</option>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>
      <input type="number" value={values.cpu} onChange={(event) => update("cpu", Number(event.target.value))} required min={1} max={1024} placeholder="CPU cores" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input type="number" value={values.ram} onChange={(event) => update("ram", Number(event.target.value))} required min={1} max={1048576} placeholder="RAM GB" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input type="number" value={values.storage} onChange={(event) => update("storage", Number(event.target.value))} required min={1} max={10485760} placeholder="Storage GB" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input value={values.ip} onChange={(event) => update("ip", event.target.value)} required placeholder="IP address" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono outline-none" />
      <select value={values.status} onChange={(event) => update("status", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="MAINTENANCE">Maintenance</option>
        <option value="ERROR">Error</option>
      </select>
      <div className="flex gap-3">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{submitLabel}</button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">Cancel</button>
      </div>
    </form>
  );
}
=======
"use client";

import { FormEvent, useState } from "react";

export interface ServerFormValues {
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ram: number;
  storage: number;
  ip: string;
  status: string;
  projectId: number;
}

export interface ServerFormProps {
  initial?: Partial<ServerFormValues>;
  projects: Array<{ id: number; name: string }>;
  onSubmit: (values: ServerFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

const blankValues: ServerFormValues = {
  name: "",
  provider: "AWS",
  region: "",
  cpu: 1,
  ram: 1,
  storage: 20,
  ip: "",
  status: "RUNNING",
  projectId: 0,
};

export function ServerForm({
  initial,
  projects,
  onSubmit,
  onCancel,
  submitLabel,
}: ServerFormProps) {
  const [values, setValues] = useState<ServerFormValues>({
    ...blankValues,
    ...initial,
  });
  const [error, setError] = useState("");

  function update<K extends keyof ServerFormValues>(
    key: K,
    value: ServerFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/.test(values.ip)) {
      setError("Enter a valid IPv4 address.");
      return;
    }
    if (values.projectId <= 0) {
      setError("Select a project.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save server");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:grid-cols-2"
    >
      {error && (
        <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <input value={values.name} onChange={(event) => update("name", event.target.value)} required minLength={2} placeholder="Server name" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.provider} onChange={(event) => update("provider", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        {["AWS", "OVH", "AZURE", "GOOGLE_CLOUD", "DIGITAL_OCEAN", "OTHER"].map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <input value={values.region} onChange={(event) => update("region", event.target.value)} required placeholder="Region" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <select value={values.projectId} onChange={(event) => update("projectId", Number(event.target.value))} required className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value={0}>Select project</option>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>
      <input type="number" value={values.cpu} onChange={(event) => update("cpu", Number(event.target.value))} required min={1} max={1024} placeholder="CPU cores" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input type="number" value={values.ram} onChange={(event) => update("ram", Number(event.target.value))} required min={1} max={1048576} placeholder="RAM GB" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input type="number" value={values.storage} onChange={(event) => update("storage", Number(event.target.value))} required min={1} max={10485760} placeholder="Storage GB" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none" />
      <input value={values.ip} onChange={(event) => update("ip", event.target.value)} required placeholder="IP address" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono outline-none" />
      <select value={values.status} onChange={(event) => update("status", event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="MAINTENANCE">Maintenance</option>
        <option value="ERROR">Error</option>
      </select>
      <div className="flex gap-3">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">{submitLabel}</button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">Cancel</button>
      </div>
    </form>
  );
}
>>>>>>> origin/main
