<<<<<<< HEAD
import { AlertSeverityBadge } from "./alert-badges";

export interface AlertRuleRow {
  id: number;
  name: string;
  metricType: "CPU" | "RAM";
  threshold: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  enabled: boolean;
  serverId: number;
  server: { id: number; name: string };
}

export function AlertRulesTable({
  rules,
  loading,
  canManage,
  onEdit,
  onDelete,
  onToggle,
}: {
  rules: AlertRuleRow[];
  loading: boolean;
  canManage: boolean;
  onEdit: (rule: AlertRuleRow) => void;
  onDelete: (rule: AlertRuleRow) => void;
  onToggle: (rule: AlertRuleRow) => void;
}) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading alert rules...</div>;
  }
  if (rules.length === 0) {
    return <div className="p-10 text-center text-slate-400">No alert rules match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Rule</th>
            <th className="px-5 py-4">Server</th>
            <th className="px-5 py-4">Metric</th>
            <th className="px-5 py-4">Threshold</th>
            <th className="px-5 py-4">Severity</th>
            <th className="px-5 py-4">Enabled</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rules.map((rule) => (
            <tr key={rule.id} className="text-sm">
              <td className="px-5 py-4 font-medium">{rule.name}</td>
              <td className="px-5 py-4 text-slate-400">{rule.server?.name ?? "Unknown server"}</td>
              <td className="px-5 py-4 text-slate-300">{rule.metricType}</td>
              <td className="px-5 py-4 font-mono text-slate-300">{rule.threshold}%</td>
              <td className="px-5 py-4"><AlertSeverityBadge severity={rule.severity} /></td>
              <td className="px-5 py-4">
                <span className={rule.enabled ? "text-emerald-300" : "text-slate-500"}>
                  {rule.enabled ? "Enabled" : "Disabled"}
                </span>
              </td>
              <td className="px-5 py-4 text-right">
                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggle(rule)}
                      className="mr-2 rounded-lg border border-slate-700 px-3 py-2 text-xs"
                    >
                      {rule.enabled ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(rule)}
                      className="mr-2 rounded-lg border border-slate-700 px-3 py-2 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rule)}
                      className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300"
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
=======
import { AlertSeverityBadge } from "./alert-badges";

export interface AlertRuleRow {
  id: number;
  name: string;
  metricType: "CPU" | "RAM";
  threshold: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  enabled: boolean;
  serverId: number;
  server: { id: number; name: string };
}

export function AlertRulesTable({
  rules,
  loading,
  canManage,
  onEdit,
  onDelete,
  onToggle,
}: {
  rules: AlertRuleRow[];
  loading: boolean;
  canManage: boolean;
  onEdit: (rule: AlertRuleRow) => void;
  onDelete: (rule: AlertRuleRow) => void;
  onToggle: (rule: AlertRuleRow) => void;
}) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading alert rules...</div>;
  }
  if (rules.length === 0) {
    return <div className="p-10 text-center text-slate-400">No alert rules match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Rule</th>
            <th className="px-5 py-4">Server</th>
            <th className="px-5 py-4">Metric</th>
            <th className="px-5 py-4">Threshold</th>
            <th className="px-5 py-4">Severity</th>
            <th className="px-5 py-4">Enabled</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rules.map((rule) => (
            <tr key={rule.id} className="text-sm">
              <td className="px-5 py-4 font-medium">{rule.name}</td>
              <td className="px-5 py-4 text-slate-400">{rule.server?.name ?? "Unknown server"}</td>
              <td className="px-5 py-4 text-slate-300">{rule.metricType}</td>
              <td className="px-5 py-4 font-mono text-slate-300">{rule.threshold}%</td>
              <td className="px-5 py-4"><AlertSeverityBadge severity={rule.severity} /></td>
              <td className="px-5 py-4">
                <span className={rule.enabled ? "text-emerald-300" : "text-slate-500"}>
                  {rule.enabled ? "Enabled" : "Disabled"}
                </span>
              </td>
              <td className="px-5 py-4 text-right">
                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggle(rule)}
                      className="mr-2 rounded-lg border border-slate-700 px-3 py-2 text-xs"
                    >
                      {rule.enabled ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(rule)}
                      className="mr-2 rounded-lg border border-slate-700 px-3 py-2 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rule)}
                      className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300"
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
>>>>>>> origin/main
