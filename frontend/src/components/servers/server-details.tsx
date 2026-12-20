<<<<<<< HEAD
import { ServerRow } from "./server-table";
import { ServerStatusBadge } from "./server-status-badge";

export function ServerDetails({
  server,
  onClose,
}: {
  server: ServerRow;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <section className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-blue-300">Server details</p>
            <h2 className="mt-1 text-2xl font-semibold">{server.name}</h2>
          </div>
          <ServerStatusBadge status={server.status} />
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-slate-500">Provider</dt><dd className="mt-1">{server.provider}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Region</dt><dd className="mt-1">{server.region}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">CPU</dt><dd className="mt-1">{server.cpu} cores</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">RAM</dt><dd className="mt-1">{server.ram} GB</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Storage</dt><dd className="mt-1">{server.storage} GB</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">IP address</dt><dd className="mt-1 font-mono">{server.ip}</dd></div>
          <div className="sm:col-span-2"><dt className="text-xs uppercase text-slate-500">Project</dt><dd className="mt-1">{server.project?.name}</dd></div>
          {server.createdAt && <div className="sm:col-span-2"><dt className="text-xs uppercase text-slate-500">Created</dt><dd className="mt-1">{new Date(server.createdAt).toLocaleString()}</dd></div>}
        </dl>
        <button type="button" onClick={onClose} className="mt-6 w-full rounded-xl border border-slate-700 px-4 py-3">Close</button>
      </section>
    </div>
  );
}
=======
import { ServerRow } from "./server-table";
import { ServerStatusBadge } from "./server-status-badge";

export function ServerDetails({
  server,
  onClose,
}: {
  server: ServerRow;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <section className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-blue-300">Server details</p>
            <h2 className="mt-1 text-2xl font-semibold">{server.name}</h2>
          </div>
          <ServerStatusBadge status={server.status} />
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-slate-500">Provider</dt><dd className="mt-1">{server.provider}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Region</dt><dd className="mt-1">{server.region}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">CPU</dt><dd className="mt-1">{server.cpu} cores</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">RAM</dt><dd className="mt-1">{server.ram} GB</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Storage</dt><dd className="mt-1">{server.storage} GB</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">IP address</dt><dd className="mt-1 font-mono">{server.ip}</dd></div>
          <div className="sm:col-span-2"><dt className="text-xs uppercase text-slate-500">Project</dt><dd className="mt-1">{server.project?.name}</dd></div>
          {server.createdAt && <div className="sm:col-span-2"><dt className="text-xs uppercase text-slate-500">Created</dt><dd className="mt-1">{new Date(server.createdAt).toLocaleString()}</dd></div>}
        </dl>
        <button type="button" onClick={onClose} className="mt-6 w-full rounded-xl border border-slate-700 px-4 py-3">Close</button>
      </section>
    </div>
  );
}
>>>>>>> origin/main
