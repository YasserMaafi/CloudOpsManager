<<<<<<< HEAD
import { BackendHealthStatus } from "@/components/backend-health-status";

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_38%)]" />
      <section className="w-full max-w-3xl rounded-3xl border border-slate-800/80 bg-slate-950/80 p-8 shadow-2xl shadow-blue-950/30 backdrop-blur sm:p-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold text-white">
            CO
          </div>
          <span className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-300">
            Infrastructure Platform
          </span>
        </div>

        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          CloudOps Manager
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          Manage cloud infrastructure, monitor server health, organize teams and
          environments, and centralize operational alerts from one platform.
        </p>

        <div className="mt-10">
          <BackendHealthStatus />
        </div>
      </section>
    </main>
  );
}
=======
import { BackendHealthStatus } from "@/components/backend-health-status";

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_38%)]" />
      <section className="w-full max-w-3xl rounded-3xl border border-slate-800/80 bg-slate-950/80 p-8 shadow-2xl shadow-blue-950/30 backdrop-blur sm:p-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold text-white">
            CO
          </div>
          <span className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-300">
            Infrastructure Platform
          </span>
        </div>

        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          CloudOps Manager
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          Manage cloud infrastructure, monitor server health, organize teams and
          environments, and centralize operational alerts from one platform.
        </p>

        <div className="mt-10">
          <BackendHealthStatus />
        </div>
      </section>
    </main>
  );
}
>>>>>>> origin/main
