<<<<<<< HEAD
import Link from "next/link";

export function DashboardStatCard({
  label,
  value,
  detail,
  href,
  tone = "text-white",
}: {
  label: string;
  value: number | string | null;
  detail: string;
  href: string;
  tone?: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-slate-800 bg-slate-900/40 p-5 transition hover:border-slate-700"
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${tone}`}>{value ?? "—"}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </Link>
  );
}
=======
import Link from "next/link";

export function DashboardStatCard({
  label,
  value,
  detail,
  href,
  tone = "text-white",
}: {
  label: string;
  value: number | string | null;
  detail: string;
  href: string;
  tone?: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-slate-800 bg-slate-900/40 p-5 transition hover:border-slate-700"
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${tone}`}>{value ?? "—"}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </Link>
  );
}
>>>>>>> origin/main
