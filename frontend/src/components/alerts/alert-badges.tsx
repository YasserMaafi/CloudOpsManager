<<<<<<< HEAD
const severityStyles: Record<string, string> = {
  LOW: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  MEDIUM: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  HIGH: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  CRITICAL: "border-red-500/30 bg-red-500/10 text-red-300",
};

const statusStyles: Record<string, string> = {
  ACTIVE: "border-red-500/30 bg-red-500/10 text-red-300",
  ACKNOWLEDGED: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  RESOLVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
};

export function AlertSeverityBadge({ severity }: { severity: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${severityStyles[severity] ?? severityStyles.LOW}`}
    >
      {severity}
    </span>
  );
}

export function AlertStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status] ?? statusStyles.ACTIVE}`}
    >
      {status}
    </span>
  );
}
=======
const severityStyles: Record<string, string> = {
  LOW: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  MEDIUM: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  HIGH: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  CRITICAL: "border-red-500/30 bg-red-500/10 text-red-300",
};

const statusStyles: Record<string, string> = {
  ACTIVE: "border-red-500/30 bg-red-500/10 text-red-300",
  ACKNOWLEDGED: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  RESOLVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
};

export function AlertSeverityBadge({ severity }: { severity: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${severityStyles[severity] ?? severityStyles.LOW}`}
    >
      {severity}
    </span>
  );
}

export function AlertStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status] ?? statusStyles.ACTIVE}`}
    >
      {status}
    </span>
  );
}
>>>>>>> origin/main
