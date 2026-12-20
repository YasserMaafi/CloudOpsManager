<<<<<<< HEAD
"use client";

import { useEffect, useRef, useState } from "react";
import { API_URL } from "@/lib/api";

type HealthStatus = "loading" | "connected" | "disconnected";

export function BackendHealthStatus() {
  const [status, setStatus] = useState<HealthStatus>("loading");
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) {
      return;
    }
    hasChecked.current = true;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`);
        }
        return response.json();
      })
      .then((health: unknown) => {
        if (
          typeof health === "object" &&
          health !== null &&
          "status" in health &&
          health.status === "ok"
        ) {
          setStatus("connected");
        } else {
          setStatus("disconnected");
        }
      })
      .catch(() => setStatus("disconnected"))
      .finally(() => window.clearTimeout(timeout));

    return () => controller.abort();
  }, []);

  const styles =
    status === "connected"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : status === "disconnected"
        ? "border-red-500/30 bg-red-500/10 text-red-300"
        : "border-slate-700 bg-slate-900 text-slate-300";

  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-5 py-4 ${styles}`}
      role="status"
      aria-live="polite"
    >
      <span className="text-sm font-medium">Backend connection</span>
      <span className="flex items-center gap-2 text-sm font-semibold">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            status === "connected"
              ? "bg-emerald-400"
              : status === "disconnected"
                ? "bg-red-400"
                : "animate-pulse bg-slate-500"
          }`}
        />
        {status === "loading"
          ? "Loading..."
          : status === "connected"
            ? "Connected"
            : "Disconnected"}
      </span>
    </div>
  );
}
=======
"use client";

import { useEffect, useRef, useState } from "react";
import { API_URL } from "@/lib/api";

type HealthStatus = "loading" | "connected" | "disconnected";

export function BackendHealthStatus() {
  const [status, setStatus] = useState<HealthStatus>("loading");
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) {
      return;
    }
    hasChecked.current = true;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`);
        }
        return response.json();
      })
      .then((health: unknown) => {
        if (
          typeof health === "object" &&
          health !== null &&
          "status" in health &&
          health.status === "ok"
        ) {
          setStatus("connected");
        } else {
          setStatus("disconnected");
        }
      })
      .catch(() => setStatus("disconnected"))
      .finally(() => window.clearTimeout(timeout));

    return () => controller.abort();
  }, []);

  const styles =
    status === "connected"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : status === "disconnected"
        ? "border-red-500/30 bg-red-500/10 text-red-300"
        : "border-slate-700 bg-slate-900 text-slate-300";

  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-5 py-4 ${styles}`}
      role="status"
      aria-live="polite"
    >
      <span className="text-sm font-medium">Backend connection</span>
      <span className="flex items-center gap-2 text-sm font-semibold">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            status === "connected"
              ? "bg-emerald-400"
              : status === "disconnected"
                ? "bg-red-400"
                : "animate-pulse bg-slate-500"
          }`}
        />
        {status === "loading"
          ? "Loading..."
          : status === "connected"
            ? "Connected"
            : "Disconnected"}
      </span>
    </div>
  );
}
>>>>>>> origin/main
