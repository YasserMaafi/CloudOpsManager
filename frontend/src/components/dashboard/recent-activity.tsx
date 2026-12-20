<<<<<<< HEAD
import Link from "next/link";

export interface ActivityEvent {
  id: string;
  type:
    | "ALERT_CREATED"
    | "ALERT_ACKNOWLEDGED"
    | "ALERT_RESOLVED"
    | "SERVER_CREATED"
    | "APPLICATION_CREATED"
    | "PROJECT_CREATED";
  description: string;
  occurredAt: string;
  resourceType: string;
  resourceId: number;
  href: string;
}

const typeLabels: Record<ActivityEvent["type"], string> = {
  ALERT_CREATED: "Alert",
  ALERT_ACKNOWLEDGED: "Acknowledged",
  ALERT_RESOLVED: "Resolved",
  SERVER_CREATED: "Server",
  APPLICATION_CREATED: "Application",
  PROJECT_CREATED: "Project",
};

const typeTones: Record<ActivityEvent["type"], string> = {
  ALERT_CREATED: "text-red-300",
  ALERT_ACKNOWLEDGED: "text-yellow-300",
  ALERT_RESOLVED: "text-emerald-300",
  SERVER_CREATED: "text-blue-300",
  APPLICATION_CREATED: "text-violet-300",
  PROJECT_CREATED: "text-sky-300",
};

export function RecentActivity({
  events,
  loading,
}: {
  events: ActivityEvent[];
  loading: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <h2 className="font-medium">Recent activity</h2>
        <Link href="/dashboard/alerts" className="text-xs text-blue-300 hover:text-blue-200">
          View alerts
        </Link>
      </div>
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading recent activity...</div>
      ) : events.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">No recent activity yet.</div>
      ) : (
        <ul className="divide-y divide-slate-800">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-4 px-5 py-4">
              <span className={`mt-0.5 min-w-24 text-[10px] font-semibold uppercase tracking-wide ${typeTones[event.type]}`}>
                {typeLabels[event.type]}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={event.href} className="text-sm text-slate-200 hover:text-white">
                  {event.description}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(event.occurredAt).toLocaleString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
=======
import Link from "next/link";

export interface ActivityEvent {
  id: string;
  type:
    | "ALERT_CREATED"
    | "ALERT_ACKNOWLEDGED"
    | "ALERT_RESOLVED"
    | "SERVER_CREATED"
    | "APPLICATION_CREATED"
    | "PROJECT_CREATED";
  description: string;
  occurredAt: string;
  resourceType: string;
  resourceId: number;
  href: string;
}

const typeLabels: Record<ActivityEvent["type"], string> = {
  ALERT_CREATED: "Alert",
  ALERT_ACKNOWLEDGED: "Acknowledged",
  ALERT_RESOLVED: "Resolved",
  SERVER_CREATED: "Server",
  APPLICATION_CREATED: "Application",
  PROJECT_CREATED: "Project",
};

const typeTones: Record<ActivityEvent["type"], string> = {
  ALERT_CREATED: "text-red-300",
  ALERT_ACKNOWLEDGED: "text-yellow-300",
  ALERT_RESOLVED: "text-emerald-300",
  SERVER_CREATED: "text-blue-300",
  APPLICATION_CREATED: "text-violet-300",
  PROJECT_CREATED: "text-sky-300",
};

export function RecentActivity({
  events,
  loading,
}: {
  events: ActivityEvent[];
  loading: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <h2 className="font-medium">Recent activity</h2>
        <Link href="/dashboard/alerts" className="text-xs text-blue-300 hover:text-blue-200">
          View alerts
        </Link>
      </div>
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading recent activity...</div>
      ) : events.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">No recent activity yet.</div>
      ) : (
        <ul className="divide-y divide-slate-800">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-4 px-5 py-4">
              <span className={`mt-0.5 min-w-24 text-[10px] font-semibold uppercase tracking-wide ${typeTones[event.type]}`}>
                {typeLabels[event.type]}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={event.href} className="text-sm text-slate-200 hover:text-white">
                  {event.description}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(event.occurredAt).toLocaleString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
>>>>>>> origin/main
