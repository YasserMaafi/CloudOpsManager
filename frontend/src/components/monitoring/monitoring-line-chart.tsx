<<<<<<< HEAD
"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface MonitoringPoint {
  timestamp: string;
  cpuUsage: number;
  ramUsage: number;
  isUp?: boolean;
}

export function MonitoringLineChart({
  data,
  metric,
  title,
}: {
  data: MonitoringPoint[];
  metric: "cpuUsage" | "ramUsage";
  title: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
      <h2 className="mb-5 text-sm font-medium text-slate-300">{title}</h2>
      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Waiting for monitoring measurements...
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickFormatter={(value: string) =>
                  new Date(value).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                }
                minTickGap={30}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickFormatter={(value: number) => `${value}%`}
              />
              <Tooltip
                labelFormatter={(value) => new Date(String(value)).toLocaleString()}
                formatter={(value) => [`${Number(value).toFixed(2)}%`, title]}
                contentStyle={{
                  background: "#020617",
                  border: "1px solid #334155",
                  borderRadius: 12,
                  color: "#e2e8f0",
                }}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke={metric === "cpuUsage" ? "#60a5fa" : "#a78bfa"}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
=======
"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface MonitoringPoint {
  timestamp: string;
  cpuUsage: number;
  ramUsage: number;
  isUp?: boolean;
}

export function MonitoringLineChart({
  data,
  metric,
  title,
}: {
  data: MonitoringPoint[];
  metric: "cpuUsage" | "ramUsage";
  title: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
      <h2 className="mb-5 text-sm font-medium text-slate-300">{title}</h2>
      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Waiting for monitoring measurements...
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickFormatter={(value: string) =>
                  new Date(value).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                }
                minTickGap={30}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickFormatter={(value: number) => `${value}%`}
              />
              <Tooltip
                labelFormatter={(value) => new Date(String(value)).toLocaleString()}
                formatter={(value) => [`${Number(value).toFixed(2)}%`, title]}
                contentStyle={{
                  background: "#020617",
                  border: "1px solid #334155",
                  borderRadius: 12,
                  color: "#e2e8f0",
                }}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke={metric === "cpuUsage" ? "#60a5fa" : "#a78bfa"}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
>>>>>>> origin/main
