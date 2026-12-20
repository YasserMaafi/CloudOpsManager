<<<<<<< HEAD
import {
  AlertSeverityBadge,
  AlertStatusBadge,
} from "./alert-badges";

export interface AlertRow {
  id: number;
  message: string;
  alertRuleName: string;
  severity: string;
  status: string;
  triggeredValue: number;
  threshold: number;
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  server: { id: number; name: string };
}

function formatTimestamp(value: string | null) {
  return value ? new Date(value).toLocaleString() : "—";
}

export function AlertsTable({
  alerts,
  loading,
  canManage,
  actingOnId,
  onAcknowledge,
  onResolve,
}: {
  alerts: AlertRow[];
  loading: boolean;
  canManage: boolean;
  actingOnId: number | null;
  onAcknowledge: (alert: AlertRow) => void;
  onResolve: (alert: AlertRow) => void;
}) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading incidents...</div>;
  }
  if (alerts.length === 0) {
    return <div className="p-10 text-center text-slate-400">No incidents match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1150px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Incident</th>
            <th className="px-5 py-4">Server / Rule</th>
            <th className="px-5 py-4">Severity</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Triggered / Threshold</th>
            <th className="px-5 py-4">Created</th>
            <th className="px-5 py-4">Acknowledged / Resolved</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {alerts.map((alert) => (
            <tr key={alert.id} className="text-sm">
              <td className="max-w-[280px] px-5 py-4">
                <div className="font-medium text-slate-200">{alert.message}</div>
                <div className="mt-1 text-xs text-slate-500">Incident #{alert.id}</div>
              </td>
              <td className="px-5 py-4">
                <div className="text-slate-200">{alert.server?.name ?? "Unknown server"}</div>
                <div className="mt-1 text-xs text-slate-500">{alert.alertRuleName}</div>
              </td>
              <td className="px-5 py-4"><AlertSeverityBadge severity={alert.severity} /></td>
              <td className="px-5 py-4"><AlertStatusBadge status={alert.status} /></td>
              <td className="px-5 py-4 font-mono text-slate-300">
                {alert.triggeredValue}% / {alert.threshold}%
              </td>
              <td className="px-5 py-4 text-slate-400">{formatTimestamp(alert.createdAt)}</td>
              <td className="px-5 py-4 text-xs text-slate-400">
                <div>Ack: {formatTimestamp(alert.acknowledgedAt)}</div>
                <div className="mt-1">Resolved: {formatTimestamp(alert.resolvedAt)}</div>
              </td>
              <td className="px-5 py-4 text-right">
                {canManage && alert.status === "ACTIVE" && (
                  <button
                    type="button"
                    disabled={actingOnId === alert.id}
                    onClick={() => onAcknowledge(alert)}
                    className="mr-2 rounded-lg border border-yellow-500/30 px-3 py-2 text-xs text-yellow-200 hover:bg-yellow-500/10"
                  >
                    {actingOnId === alert.id ? "Updating..." : "Acknowledge"}
                  </button>
                )}
                {canManage && alert.status !== "RESOLVED" && (
                  <button
                    type="button"
                    disabled={actingOnId === alert.id}
                    onClick={() => onResolve(alert)}
                    className="rounded-lg border border-emerald-500/30 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-500/10"
                  >
                    {actingOnId === alert.id ? "Updating..." : "Resolve"}
                  </button>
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
import {
  AlertSeverityBadge,
  AlertStatusBadge,
} from "./alert-badges";

export interface AlertRow {
  id: number;
  message: string;
  alertRuleName: string;
  severity: string;
  status: string;
  triggeredValue: number;
  threshold: number;
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  server: { id: number; name: string };
}

function formatTimestamp(value: string | null) {
  return value ? new Date(value).toLocaleString() : "—";
}

export function AlertsTable({
  alerts,
  loading,
  canManage,
  actingOnId,
  onAcknowledge,
  onResolve,
}: {
  alerts: AlertRow[];
  loading: boolean;
  canManage: boolean;
  actingOnId: number | null;
  onAcknowledge: (alert: AlertRow) => void;
  onResolve: (alert: AlertRow) => void;
}) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading incidents...</div>;
  }
  if (alerts.length === 0) {
    return <div className="p-10 text-center text-slate-400">No incidents match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1150px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Incident</th>
            <th className="px-5 py-4">Server / Rule</th>
            <th className="px-5 py-4">Severity</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Triggered / Threshold</th>
            <th className="px-5 py-4">Created</th>
            <th className="px-5 py-4">Acknowledged / Resolved</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {alerts.map((alert) => (
            <tr key={alert.id} className="text-sm">
              <td className="max-w-[280px] px-5 py-4">
                <div className="font-medium text-slate-200">{alert.message}</div>
                <div className="mt-1 text-xs text-slate-500">Incident #{alert.id}</div>
              </td>
              <td className="px-5 py-4">
                <div className="text-slate-200">{alert.server?.name ?? "Unknown server"}</div>
                <div className="mt-1 text-xs text-slate-500">{alert.alertRuleName}</div>
              </td>
              <td className="px-5 py-4"><AlertSeverityBadge severity={alert.severity} /></td>
              <td className="px-5 py-4"><AlertStatusBadge status={alert.status} /></td>
              <td className="px-5 py-4 font-mono text-slate-300">
                {alert.triggeredValue}% / {alert.threshold}%
              </td>
              <td className="px-5 py-4 text-slate-400">{formatTimestamp(alert.createdAt)}</td>
              <td className="px-5 py-4 text-xs text-slate-400">
                <div>Ack: {formatTimestamp(alert.acknowledgedAt)}</div>
                <div className="mt-1">Resolved: {formatTimestamp(alert.resolvedAt)}</div>
              </td>
              <td className="px-5 py-4 text-right">
                {canManage && alert.status === "ACTIVE" && (
                  <button
                    type="button"
                    disabled={actingOnId === alert.id}
                    onClick={() => onAcknowledge(alert)}
                    className="mr-2 rounded-lg border border-yellow-500/30 px-3 py-2 text-xs text-yellow-200 hover:bg-yellow-500/10"
                  >
                    {actingOnId === alert.id ? "Updating..." : "Acknowledge"}
                  </button>
                )}
                {canManage && alert.status !== "RESOLVED" && (
                  <button
                    type="button"
                    disabled={actingOnId === alert.id}
                    onClick={() => onResolve(alert)}
                    className="rounded-lg border border-emerald-500/30 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-500/10"
                  >
                    {actingOnId === alert.id ? "Updating..." : "Resolve"}
                  </button>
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
