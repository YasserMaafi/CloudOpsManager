<<<<<<< HEAD
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertRuleForm,
  AlertRuleFormValues,
} from "@/components/alerts/alert-rule-form";
import {
  AlertRuleRow,
  AlertRulesTable,
} from "@/components/alerts/alert-rules-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface AlertRulesResponse {
  data: AlertRuleRow[];
  total: number;
}

interface ServerOption {
  id: number;
  name: string;
}

interface ServerResponse {
  data: ServerOption[];
}

export default function AlertRulesPage() {
  const { profile } = useAuthenticatedRole();
  const canManage = profile?.role === "ADMIN" || profile?.role === "DEVOPS";
  const [rules, setRules] = useState<AlertRuleRow[]>([]);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [serverFilter, setServerFilter] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AlertRuleRow | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ limit: "100" });
    if (serverFilter) params.set("serverId", serverFilter);
    if (enabledFilter) params.set("enabled", enabledFilter);
    try {
      const result = await apiRequest<AlertRulesResponse>(`/alert-rules?${params.toString()}`);
      setRules(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load alert rules");
    } finally {
      setLoading(false);
    }
  }, [enabledFilter, serverFilter]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  useEffect(() => {
    apiRequest<ServerResponse>("/servers?limit=100")
      .then((response) => setServers(response.data))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load servers");
      });
  }, []);

  async function saveRule(values: AlertRuleFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/alert-rules/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Alert rule updated.");
    } else {
      await apiRequest("/alert-rules", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Alert rule created.");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteRule(rule: AlertRuleRow) {
    if (!window.confirm(`Delete alert rule "${rule.name}"? Existing incidents will be preserved.`)) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alert-rules/${rule.id}`, { method: "DELETE" });
      setSuccess("Alert rule deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete alert rule");
    }
  }

  async function toggleRule(rule: AlertRuleRow) {
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alert-rules/${rule.id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: !rule.enabled }),
      });
      setSuccess(`Alert rule ${rule.enabled ? "disabled" : "enabled"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update alert rule");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-blue-300">Incident management</p>
          <h1 className="mt-1 text-3xl font-semibold">Alert rules</h1>
          <p className="mt-2 text-sm text-slate-400">Rules are evaluated after each available server measurement is stored.</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400"
          >
            Create rule
          </button>
        )}
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {showForm && canManage && (
        <div className="mb-5">
          <AlertRuleForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              metricType: editing.metricType,
              threshold: editing.threshold,
              severity: editing.severity,
              serverId: editing.serverId,
              enabled: editing.enabled,
            } : undefined}
            servers={servers}
            onSubmit={saveRule}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}
      <section className="mb-5 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs text-slate-400">
            Server
            <select
              value={serverFilter}
              onChange={(event) => setServerFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All servers</option>
              {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Enabled status
            <select
              value={enabledFilter}
              onChange={(event) => setEnabledFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All rules</option>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </select>
          </label>
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-800">
        <AlertRulesTable
          rules={rules}
          loading={loading}
          canManage={canManage}
          onEdit={(rule) => { setEditing(rule); setShowForm(true); }}
          onDelete={(rule) => void deleteRule(rule)}
          onToggle={(rule) => void toggleRule(rule)}
        />
      </section>
    </DashboardLayout>
  );
}
=======
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertRuleForm,
  AlertRuleFormValues,
} from "@/components/alerts/alert-rule-form";
import {
  AlertRuleRow,
  AlertRulesTable,
} from "@/components/alerts/alert-rules-table";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuthenticatedRole } from "@/hooks/use-authenticated-role";
import { apiRequest } from "@/lib/api";

interface AlertRulesResponse {
  data: AlertRuleRow[];
  total: number;
}

interface ServerOption {
  id: number;
  name: string;
}

interface ServerResponse {
  data: ServerOption[];
}

export default function AlertRulesPage() {
  const { profile } = useAuthenticatedRole();
  const canManage = profile?.role === "ADMIN" || profile?.role === "DEVOPS";
  const [rules, setRules] = useState<AlertRuleRow[]>([]);
  const [servers, setServers] = useState<ServerOption[]>([]);
  const [serverFilter, setServerFilter] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AlertRuleRow | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ limit: "100" });
    if (serverFilter) params.set("serverId", serverFilter);
    if (enabledFilter) params.set("enabled", enabledFilter);
    try {
      const result = await apiRequest<AlertRulesResponse>(`/alert-rules?${params.toString()}`);
      setRules(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load alert rules");
    } finally {
      setLoading(false);
    }
  }, [enabledFilter, serverFilter]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initial);
  }, [load]);

  useEffect(() => {
    apiRequest<ServerResponse>("/servers?limit=100")
      .then((response) => setServers(response.data))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load servers");
      });
  }, []);

  async function saveRule(values: AlertRuleFormValues) {
    setError("");
    setSuccess("");
    if (editing) {
      await apiRequest(`/alert-rules/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setSuccess("Alert rule updated.");
    } else {
      await apiRequest("/alert-rules", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSuccess("Alert rule created.");
    }
    setShowForm(false);
    setEditing(null);
    await load();
  }

  async function deleteRule(rule: AlertRuleRow) {
    if (!window.confirm(`Delete alert rule "${rule.name}"? Existing incidents will be preserved.`)) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alert-rules/${rule.id}`, { method: "DELETE" });
      setSuccess("Alert rule deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete alert rule");
    }
  }

  async function toggleRule(rule: AlertRuleRow) {
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/alert-rules/${rule.id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: !rule.enabled }),
      });
      setSuccess(`Alert rule ${rule.enabled ? "disabled" : "enabled"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update alert rule");
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-blue-300">Incident management</p>
          <h1 className="mt-1 text-3xl font-semibold">Alert rules</h1>
          <p className="mt-2 text-sm text-slate-400">Rules are evaluated after each available server measurement is stored.</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold hover:bg-blue-400"
          >
            Create rule
          </button>
        )}
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {showForm && canManage && (
        <div className="mb-5">
          <AlertRuleForm
            key={editing?.id ?? "new"}
            initial={editing ? {
              name: editing.name,
              metricType: editing.metricType,
              threshold: editing.threshold,
              severity: editing.severity,
              serverId: editing.serverId,
              enabled: editing.enabled,
            } : undefined}
            servers={servers}
            onSubmit={saveRule}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}
      <section className="mb-5 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs text-slate-400">
            Server
            <select
              value={serverFilter}
              onChange={(event) => setServerFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All servers</option>
              {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Enabled status
            <select
              value={enabledFilter}
              onChange={(event) => setEnabledFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">All rules</option>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </select>
          </label>
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-800">
        <AlertRulesTable
          rules={rules}
          loading={loading}
          canManage={canManage}
          onEdit={(rule) => { setEditing(rule); setShowForm(true); }}
          onDelete={(rule) => void deleteRule(rule)}
          onToggle={(rule) => void toggleRule(rule)}
        />
      </section>
    </DashboardLayout>
  );
}
>>>>>>> origin/main
