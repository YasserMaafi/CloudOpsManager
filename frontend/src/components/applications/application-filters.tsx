<<<<<<< HEAD
export interface ApplicationFiltersProps {
  name: string;
  status: string;
  serverId: string;
  environmentId: string;
  servers: Array<{ id: number; name: string }>;
  environments: Array<{ id: number; name: string }>;
  onNameChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onServerChange: (value: string) => void;
  onEnvironmentChange: (value: string) => void;
}

export function ApplicationFilters({
  name,
  status,
  serverId,
  environmentId,
  servers,
  environments,
  onNameChange,
  onStatusChange,
  onServerChange,
  onEnvironmentChange,
}: ApplicationFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <input value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="Search application" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500" />
      <select value={status} onChange={(event) => onStatusChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All statuses</option>
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="DEPLOYING">Deploying</option>
        <option value="ERROR">Error</option>
      </select>
      <select value={serverId} onChange={(event) => onServerChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All servers</option>
        {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
      </select>
      <select value={environmentId} onChange={(event) => onEnvironmentChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All environments</option>
        {environments.map((environment) => <option key={environment.id} value={environment.id}>{environment.name}</option>)}
      </select>
    </div>
  );
}
=======
export interface ApplicationFiltersProps {
  name: string;
  status: string;
  serverId: string;
  environmentId: string;
  servers: Array<{ id: number; name: string }>;
  environments: Array<{ id: number; name: string }>;
  onNameChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onServerChange: (value: string) => void;
  onEnvironmentChange: (value: string) => void;
}

export function ApplicationFilters({
  name,
  status,
  serverId,
  environmentId,
  servers,
  environments,
  onNameChange,
  onStatusChange,
  onServerChange,
  onEnvironmentChange,
}: ApplicationFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <input value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="Search application" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500" />
      <select value={status} onChange={(event) => onStatusChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All statuses</option>
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="DEPLOYING">Deploying</option>
        <option value="ERROR">Error</option>
      </select>
      <select value={serverId} onChange={(event) => onServerChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All servers</option>
        {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
      </select>
      <select value={environmentId} onChange={(event) => onEnvironmentChange(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
        <option value="">All environments</option>
        {environments.map((environment) => <option key={environment.id} value={environment.id}>{environment.name}</option>)}
      </select>
    </div>
  );
}
>>>>>>> origin/main
