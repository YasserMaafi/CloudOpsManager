<<<<<<< HEAD
export function ApplicationStats({
  total,
  running,
  stopped,
  errors,
}: {
  total: number;
  running: number;
  stopped: number;
  errors: number;
}) {
  const stats = [
    { label: "Total applications", value: total, color: "text-white" },
    { label: "Running", value: running, color: "text-emerald-300" },
    { label: "Stopped", value: stopped, color: "text-slate-300" },
    { label: "Errors", value: errors, color: "text-red-300" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-sm text-slate-400">{stat.label}</p>
          <p className={`mt-2 text-3xl font-semibold ${stat.color}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
=======
export function ApplicationStats({
  total,
  running,
  stopped,
  errors,
}: {
  total: number;
  running: number;
  stopped: number;
  errors: number;
}) {
  const stats = [
    { label: "Total applications", value: total, color: "text-white" },
    { label: "Running", value: running, color: "text-emerald-300" },
    { label: "Stopped", value: stopped, color: "text-slate-300" },
    { label: "Errors", value: errors, color: "text-red-300" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-sm text-slate-400">{stat.label}</p>
          <p className={`mt-2 text-3xl font-semibold ${stat.color}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
>>>>>>> origin/main
