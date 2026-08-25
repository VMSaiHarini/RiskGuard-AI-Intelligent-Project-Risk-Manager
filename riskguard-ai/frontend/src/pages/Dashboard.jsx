import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listProjects } from "../api";
import ProjectCard from "../components/ProjectCard";

export default function Dashboard() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    listProjects()
      .then(setProjects)
      .catch(() => setError("Couldn't reach the RiskGuard API. Is the backend running?"));
  }, []);

  const counts = (projects || []).reduce(
    (acc, p) => {
      const lvl = p.latest_assessment?.risk_level || "LOW";
      acc[lvl] = (acc[lvl] || 0) + 1;
      return acc;
    },
    { HIGH: 0, MEDIUM: 0, LOW: 0 }
  );

  return (
    <div>
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Portfolio overview</h1>
          <p className="text-sm text-muted mt-1">Every active project, scored, explained, and monitored.</p>
        </div>
        <Link
          to="/new"
          className="bg-signal hover:bg-signal/90 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          + New project
        </Link>
      </div>

      {projects && projects.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8 max-w-xl">
          <StatChip label="High risk" value={counts.HIGH} color="#FF5C5C" />
          <StatChip label="Medium risk" value={counts.MEDIUM} color="#F5A623" />
          <StatChip label="Low risk" value={counts.LOW} color="#29C48A" />
        </div>
      )}

      {error && <p className="text-sm text-riskhigh">{error}</p>}

      {!projects && !error && <p className="text-sm text-muted">Loading portfolio…</p>}

      {projects && projects.length === 0 && (
        <div className="border border-dashed border-hairline rounded-2xl p-12 text-center">
          <p className="text-ink/90 font-display font-medium mb-1">No projects yet</p>
          <p className="text-sm text-muted mb-5">Add your first project to get a risk assessment in seconds.</p>
          <Link to="/new" className="text-signal text-sm font-medium">
            Create a project →
          </Link>
        </div>
      )}

      {projects && projects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatChip({ label, value, color }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface px-4 py-3 flex items-center gap-3">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      <div>
        <div className="font-mono text-lg leading-none">{value}</div>
        <div className="text-[11px] text-muted mt-1">{label}</div>
      </div>
    </div>
  );
}
