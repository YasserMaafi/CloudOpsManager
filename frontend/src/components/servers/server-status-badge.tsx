<<<<<<< HEAD
const styles: Record<string, string> = {
  RUNNING: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  STOPPED: "border-slate-600 bg-slate-800 text-slate-300",
  MAINTENANCE: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  ERROR: "border-red-500/30 bg-red-500/10 text-red-300",
};

export function ServerStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${styles[status] ?? styles.STOPPED}`}
    >
      {status}
    </span>
  );
}
=======
const styles: Record<string, string> = {
  RUNNING: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  STOPPED: "border-slate-600 bg-slate-800 text-slate-300",
  MAINTENANCE: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  ERROR: "border-red-500/30 bg-red-500/10 text-red-300",
};

export function ServerStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${styles[status] ?? styles.STOPPED}`}
    >
      {status}
    </span>
  );
}
>>>>>>> origin/main
