<<<<<<< HEAD
import { ApplicationRow } from "./applications-table";
import { ApplicationStatusBadge } from "./application-status-badge";

export function ApplicationDetails({
  application,
  onClose,
}: {
  application: ApplicationRow;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <section className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div><p className="text-sm text-blue-300">Application details</p><h2 className="mt-1 text-2xl font-semibold">{application.name}</h2></div>
          <ApplicationStatusBadge status={application.status} />
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-slate-500">Version</dt><dd className="mt-1">{application.version}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Server</dt><dd className="mt-1">{application.server?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Environment</dt><dd className="mt-1">{application.environment?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Project</dt><dd className="mt-1">{application.server?.project?.name ?? application.environment?.project?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Created</dt><dd className="mt-1">{new Date(application.createdAt).toLocaleString()}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Last updated</dt><dd className="mt-1">{new Date(application.updatedAt).toLocaleString()}</dd></div>
        </dl>
        <button type="button" onClick={onClose} className="mt-6 w-full rounded-xl border border-slate-700 px-4 py-3">Close</button>
      </section>
    </div>
  );
}
=======
import { ApplicationRow } from "./applications-table";
import { ApplicationStatusBadge } from "./application-status-badge";

export function ApplicationDetails({
  application,
  onClose,
}: {
  application: ApplicationRow;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <section className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div><p className="text-sm text-blue-300">Application details</p><h2 className="mt-1 text-2xl font-semibold">{application.name}</h2></div>
          <ApplicationStatusBadge status={application.status} />
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-slate-500">Version</dt><dd className="mt-1">{application.version}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Server</dt><dd className="mt-1">{application.server?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Environment</dt><dd className="mt-1">{application.environment?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Project</dt><dd className="mt-1">{application.server?.project?.name ?? application.environment?.project?.name}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Created</dt><dd className="mt-1">{new Date(application.createdAt).toLocaleString()}</dd></div>
          <div><dt className="text-xs uppercase text-slate-500">Last updated</dt><dd className="mt-1">{new Date(application.updatedAt).toLocaleString()}</dd></div>
        </dl>
        <button type="button" onClick={onClose} className="mt-6 w-full rounded-xl border border-slate-700 px-4 py-3">Close</button>
      </section>
    </div>
  );
}
>>>>>>> origin/main
