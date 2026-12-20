<<<<<<< HEAD
import { ApplicationStatusBadge } from "./application-status-badge";

export interface ApplicationRow {
  id: number;
  name: string;
  version: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  serverId: number;
  environmentId: number;
  server: { id: number; name: string; project?: { id: number; name: string } };
  environment: { id: number; name: string; project?: { id: number; name: string } };
}

export function ApplicationsTable({
  applications,
  loading,
  canManage,
  onDetails,
  onEdit,
  onDelete,
}: {
  applications: ApplicationRow[];
  loading: boolean;
  canManage: boolean;
  onDetails: (application: ApplicationRow) => void;
  onEdit: (application: ApplicationRow) => void;
  onDelete: (application: ApplicationRow) => void;
}) {
  if (loading) return <div className="p-10 text-center text-slate-400">Loading applications...</div>;
  if (applications.length === 0) return <div className="p-10 text-center text-slate-400">No applications match the current filters.</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr><th className="px-5 py-4">Application</th><th className="px-5 py-4">Server</th><th className="px-5 py-4">Environment</th><th className="px-5 py-4">Project</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4 text-right">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {applications.map((application) => (
            <tr key={application.id} className="text-sm">
              <td className="px-5 py-4"><div className="font-medium">{application.name}</div><div className="mt-1 text-slate-500">v{application.version}</div></td>
              <td className="px-5 py-4 text-slate-400">{application.server?.name}</td>
              <td className="px-5 py-4 text-slate-400">{application.environment?.name}</td>
              <td className="px-5 py-4 text-slate-400">{application.server?.project?.name ?? application.environment?.project?.name}</td>
              <td className="px-5 py-4"><ApplicationStatusBadge status={application.status} /></td>
              <td className="px-5 py-4 text-slate-400">{new Date(application.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-4 text-right">
                <button onClick={() => onDetails(application)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Details</button>
                {canManage && <>
                  <button onClick={() => onEdit(application)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button>
                  <button onClick={() => onDelete(application)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button>
                </>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
=======
import { ApplicationStatusBadge } from "./application-status-badge";

export interface ApplicationRow {
  id: number;
  name: string;
  version: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  serverId: number;
  environmentId: number;
  server: { id: number; name: string; project?: { id: number; name: string } };
  environment: { id: number; name: string; project?: { id: number; name: string } };
}

export function ApplicationsTable({
  applications,
  loading,
  canManage,
  onDetails,
  onEdit,
  onDelete,
}: {
  applications: ApplicationRow[];
  loading: boolean;
  canManage: boolean;
  onDetails: (application: ApplicationRow) => void;
  onEdit: (application: ApplicationRow) => void;
  onDelete: (application: ApplicationRow) => void;
}) {
  if (loading) return <div className="p-10 text-center text-slate-400">Loading applications...</div>;
  if (applications.length === 0) return <div className="p-10 text-center text-slate-400">No applications match the current filters.</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
          <tr><th className="px-5 py-4">Application</th><th className="px-5 py-4">Server</th><th className="px-5 py-4">Environment</th><th className="px-5 py-4">Project</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4 text-right">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {applications.map((application) => (
            <tr key={application.id} className="text-sm">
              <td className="px-5 py-4"><div className="font-medium">{application.name}</div><div className="mt-1 text-slate-500">v{application.version}</div></td>
              <td className="px-5 py-4 text-slate-400">{application.server?.name}</td>
              <td className="px-5 py-4 text-slate-400">{application.environment?.name}</td>
              <td className="px-5 py-4 text-slate-400">{application.server?.project?.name ?? application.environment?.project?.name}</td>
              <td className="px-5 py-4"><ApplicationStatusBadge status={application.status} /></td>
              <td className="px-5 py-4 text-slate-400">{new Date(application.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-4 text-right">
                <button onClick={() => onDetails(application)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Details</button>
                {canManage && <>
                  <button onClick={() => onEdit(application)} className="mr-2 rounded-lg border border-slate-700 px-3 py-2">Edit</button>
                  <button onClick={() => onDelete(application)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-300">Delete</button>
                </>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
>>>>>>> origin/main
