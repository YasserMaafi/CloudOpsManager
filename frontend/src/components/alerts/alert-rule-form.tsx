<<<<<<< HEAD
"use client";

import { FormEvent, useState } from "react";

export interface AlertRuleFormValues {
  name: string;
  metricType: "CPU" | "RAM";
  threshold: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  serverId: number;
  enabled: boolean;
}

interface ServerOption {
  id: number;
  name: string;
}

export function AlertRuleForm({
  initial,
  servers,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<AlertRuleFormValues>;
  servers: ServerOption[];
  onSubmit: (values: AlertRuleFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<AlertRuleFormValues>({
    name: "",
    metricType: "CPU",
    threshold: 80,
    severity: "HIGH",
    serverId: servers[0]?.id ?? 0,
    enabled: true,
    ...initial,
  });
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!Number.isFinite(values.threshold) || values.threshold < 0 || values.threshold > 100) {
      setError("Threshold must be between 0 and 100 percent.");
      return;
    }
    if (values.serverId <= 0) {
      setError("Select a server for this rule.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save alert rule");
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
      <label className="space-y-2 text-sm text-slate-400">
        Rule name
        <input
          value={values.name}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
          minLength={2}
          maxLength={120}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
        />
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Server
        <select
          value={values.serverId}
          onChange={(event) => setValues({ ...values, serverId: Number(event.target.value) })}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value={0}>Select server</option>
          {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
        </select>
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Metric
        <select
          value={values.metricType}
          onChange={(event) => setValues({ ...values, metricType: event.target.value as "CPU" | "RAM" })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value="CPU">CPU</option>
          <option value="RAM">RAM</option>
        </select>
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Threshold (%)
        <input
          type="number"
          value={values.threshold}
          onChange={(event) => setValues({ ...values, threshold: Number(event.target.value) })}
          min={0}
          max={100}
          step={0.01}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
        />
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Severity
        <select
          value={values.severity}
          onChange={(event) => setValues({ ...values, severity: event.target.value as AlertRuleFormValues["severity"] })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </label>
      <label className="flex items-center gap-3 self-end pb-3 text-sm text-slate-300">
        <input
          type="checkbox"
          checked={values.enabled}
          onChange={(event) => setValues({ ...values, enabled: event.target.checked })}
          className="h-4 w-4 accent-blue-500"
        />
        Rule enabled
      </label>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">
          Save rule
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}
=======
"use client";

import { FormEvent, useState } from "react";

export interface AlertRuleFormValues {
  name: string;
  metricType: "CPU" | "RAM";
  threshold: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  serverId: number;
  enabled: boolean;
}

interface ServerOption {
  id: number;
  name: string;
}

export function AlertRuleForm({
  initial,
  servers,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<AlertRuleFormValues>;
  servers: ServerOption[];
  onSubmit: (values: AlertRuleFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<AlertRuleFormValues>({
    name: "",
    metricType: "CPU",
    threshold: 80,
    severity: "HIGH",
    serverId: servers[0]?.id ?? 0,
    enabled: true,
    ...initial,
  });
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!Number.isFinite(values.threshold) || values.threshold < 0 || values.threshold > 100) {
      setError("Threshold must be between 0 and 100 percent.");
      return;
    }
    if (values.serverId <= 0) {
      setError("Select a server for this rule.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save alert rule");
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
      <label className="space-y-2 text-sm text-slate-400">
        Rule name
        <input
          value={values.name}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
          minLength={2}
          maxLength={120}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
        />
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Server
        <select
          value={values.serverId}
          onChange={(event) => setValues({ ...values, serverId: Number(event.target.value) })}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value={0}>Select server</option>
          {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
        </select>
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Metric
        <select
          value={values.metricType}
          onChange={(event) => setValues({ ...values, metricType: event.target.value as "CPU" | "RAM" })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value="CPU">CPU</option>
          <option value="RAM">RAM</option>
        </select>
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Threshold (%)
        <input
          type="number"
          value={values.threshold}
          onChange={(event) => setValues({ ...values, threshold: Number(event.target.value) })}
          min={0}
          max={100}
          step={0.01}
          required
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
        />
      </label>
      <label className="space-y-2 text-sm text-slate-400">
        Severity
        <select
          value={values.severity}
          onChange={(event) => setValues({ ...values, severity: event.target.value as AlertRuleFormValues["severity"] })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </label>
      <label className="flex items-center gap-3 self-end pb-3 text-sm text-slate-300">
        <input
          type="checkbox"
          checked={values.enabled}
          onChange={(event) => setValues({ ...values, enabled: event.target.checked })}
          className="h-4 w-4 accent-blue-500"
        />
        Rule enabled
      </label>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400">
          Save rule
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-700 px-5 py-3 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}
>>>>>>> origin/main
