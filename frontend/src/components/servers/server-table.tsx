<<<<<<< HEAD
import { ServerStatusBadge } from "./server-status-badge";

export interface ServerRow {
  id: number;
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ram: number;
  storage: number;
  ip: string;
  status: string;
  createdAt?: string;
  project: { id: number; name: string };
}

export interface ServerTableProps {
  servers: ServerRow[];
  loading: boolean;
  canManage: boolean;
  onDetails: (server: ServerRow) => void;
  onEdit: (server: ServerRow) => void;
  onDelete: (server: ServerRow) => void;
}

export function ServersTable({
  servers,
  loading,
  canManage,
  onDetails,
  onEdit,
  onDelete,
}: ServerTableProps) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading servers...</div>;
  }
  if (servers.length === 0) {
    return <div className="p-10 text-center text-slate-400">No servers match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Server</th>
            <th className="px-5 py-4">Provider</th>
            <th className="px-5 py-4">Region</th>
            <th className="px-5 py-4">CPU</th>
            <th className="px-5 py-4">RAM</th>
            <th className="px-5 py-4">Storage</th>
            <th className="px-5 py-4">IP</th>
            <th className="px-5 py-4">Project</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {servers.map((server) => (
            <tr key={server.id} className="text-sm">
              <td className="px-5 py-4 font-medium">{server.name}</td>
              <td className="px-5 py-4 text-slate-400">{server.provider}</td>
              <td className="px-5 py-4 text-slate-400">{server.region}</td>
              <td className="px-5 py-4 text-slate-400">{server.cpu} cores</td>
              <td className="px-5 py-4 text-slate-400">{server.ram} GB</td>
              <td className="px-5 py-4 text-slate-400">{server.storage} GB</td>
              <td className="px-5 py-4 font-mono text-slate-300">{server.ip}</td>
              <td className="px-5 py-4 text-slate-400">{server.project?.name}</td>
              <td className="px-5 py-4"><ServerStatusBadge status={server.status} /></td>
              <td className="px-5 py-4 text-right">
                <button onClick={() => onDetails(server)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Details</button>
                {canManage && (
                  <>
                    <button onClick={() => onEdit(server)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button>
                    <button onClick={() => onDelete(server)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button>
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
import { ServerStatusBadge } from "./server-status-badge";

export interface ServerRow {
  id: number;
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ram: number;
  storage: number;
  ip: string;
  status: string;
  createdAt?: string;
  project: { id: number; name: string };
}

export interface ServerTableProps {
  servers: ServerRow[];
  loading: boolean;
  canManage: boolean;
  onDetails: (server: ServerRow) => void;
  onEdit: (server: ServerRow) => void;
  onDelete: (server: ServerRow) => void;
}

export function ServersTable({
  servers,
  loading,
  canManage,
  onDetails,
  onEdit,
  onDelete,
}: ServerTableProps) {
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading servers...</div>;
  }
  if (servers.length === 0) {
    return <div className="p-10 text-center text-slate-400">No servers match the current filters.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Server</th>
            <th className="px-5 py-4">Provider</th>
            <th className="px-5 py-4">Region</th>
            <th className="px-5 py-4">CPU</th>
            <th className="px-5 py-4">RAM</th>
            <th className="px-5 py-4">Storage</th>
            <th className="px-5 py-4">IP</th>
            <th className="px-5 py-4">Project</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {servers.map((server) => (
            <tr key={server.id} className="text-sm">
              <td className="px-5 py-4 font-medium">{server.name}</td>
              <td className="px-5 py-4 text-slate-400">{server.provider}</td>
              <td className="px-5 py-4 text-slate-400">{server.region}</td>
              <td className="px-5 py-4 text-slate-400">{server.cpu} cores</td>
              <td className="px-5 py-4 text-slate-400">{server.ram} GB</td>
              <td className="px-5 py-4 text-slate-400">{server.storage} GB</td>
              <td className="px-5 py-4 font-mono text-slate-300">{server.ip}</td>
              <td className="px-5 py-4 text-slate-400">{server.project?.name}</td>
              <td className="px-5 py-4"><ServerStatusBadge status={server.status} /></td>
              <td className="px-5 py-4 text-right">
                <button onClick={() => onDetails(server)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Details</button>
                {canManage && (
                  <>
                    <button onClick={() => onEdit(server)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button>
                    <button onClick={() => onDelete(server)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button>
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
