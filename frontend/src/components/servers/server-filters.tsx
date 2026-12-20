<<<<<<< HEAD
export interface ServerFiltersProps {
  search: string;
  provider: string;
  status: string;
  projectId: string;
  projects: Array<{ id: number; name: string }>;
  onSearchChange: (value: string) => void;
  onProviderChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onProjectChange: (value: string) => void;
}

export function ServerFilters({
  search,
  provider,
  status,
  projectId,
  projects,
  onSearchChange,
  onProviderChange,
  onStatusChange,
  onProjectChange,
}: ServerFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search server name"
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
      />
      <select
        value={provider}
        onChange={(event) => onProviderChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All providers</option>
        {["AWS", "OVH", "AZURE", "GOOGLE_CLOUD", "DIGITAL_OCEAN", "OTHER"].map(
          (item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ),
        )}
      </select>
      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All statuses</option>
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="MAINTENANCE">Maintenance</option>
        <option value="ERROR">Error</option>
      </select>
      <select
        value={projectId}
        onChange={(event) => onProjectChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All projects</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </div>
  );
}
=======
export interface ServerFiltersProps {
  search: string;
  provider: string;
  status: string;
  projectId: string;
  projects: Array<{ id: number; name: string }>;
  onSearchChange: (value: string) => void;
  onProviderChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onProjectChange: (value: string) => void;
}

export function ServerFilters({
  search,
  provider,
  status,
  projectId,
  projects,
  onSearchChange,
  onProviderChange,
  onStatusChange,
  onProjectChange,
}: ServerFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search server name"
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
      />
      <select
        value={provider}
        onChange={(event) => onProviderChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All providers</option>
        {["AWS", "OVH", "AZURE", "GOOGLE_CLOUD", "DIGITAL_OCEAN", "OTHER"].map(
          (item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ),
        )}
      </select>
      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All statuses</option>
        <option value="RUNNING">Running</option>
        <option value="STOPPED">Stopped</option>
        <option value="MAINTENANCE">Maintenance</option>
        <option value="ERROR">Error</option>
      </select>
      <select
        value={projectId}
        onChange={(event) => onProjectChange(event.target.value)}
        className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
      >
        <option value="">All projects</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </div>
  );
}
>>>>>>> origin/main
