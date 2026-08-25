import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProject,
  updateProject,
  deleteProject,
  assessProject,
  getHistory,
  getMonitor,
} from "../api";
import RiskDial from "../components/RiskDial";
import RiskBar from "../components/RiskBar";
import RankedList from "../components/RankedList";
import MonitorBanner from "../components/MonitorBanner";
import TrendChart from "../components/TrendChart";
import ProjectForm from "../components/ProjectForm";
import { riskColorClass, riskBgClass } from "../riskUtils";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [history, setHistory] = useState([]);
  const [monitor, setMonitor] = useState(null);
  const [monitorLoading, setMonitorLoading] = useState(true);
  const [assessing, setAssessing] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    const [p, h] = await Promise.all([getProject(id), getHistory(id)]);
    setProject(p);
    setHistory(h);
    setMonitorLoading(true);
    getMonitor(id)
      .then(setMonitor)
      .finally(() => setMonitorLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!project) {
    return <p className="text-sm text-muted">Loading project…</p>;
  }

  const a = project.latest_assessment;

  const handleReassess = async () => {
    setAssessing(true);
    try {
      await assessProject(id);
      await load();
    } finally {
      setAssessing(false);
    }
  };

  const handleEdit = async (form) => {
    await updateProject(id, form);
    await assessProject(id);
    setEditing(false);
    await load();
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    await deleteProject(id);
    navigate("/");
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={() => navigate("/")} className="text-xs text-muted hover:text-ink mb-3 inline-block">
            ← Portfolio
          </button>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{project.name}</h1>
          <p className="text-sm text-muted mt-1">{project.description || "No description provided."}</p>
          <p className="text-xs text-muted mt-1">Managed by {project.manager || "unassigned"}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setEditing((v) => !v)}
            className="text-sm border border-hairline hover:border-signal/50 px-3.5 py-2 rounded-lg transition-colors"
          >
            {editing ? "Cancel" : "Edit data"}
          </button>
          <button
            onClick={handleReassess}
            disabled={assessing}
            className="text-sm bg-signal hover:bg-signal/90 disabled:opacity-60 text-white px-3.5 py-2 rounded-lg transition-colors"
          >
            {assessing ? "Assessing…" : "Re-run assessment"}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="mb-10 border border-hairline rounded-2xl bg-surface p-6">
          <ProjectForm initial={project} onSubmit={handleEdit} submitLabel="Save & re-assess" />
        </div>
      ) : (
        <>
          <div className="mb-6">
            <MonitorBanner report={monitor} loading={monitorLoading} />
          </div>

          {a ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
              <div className="lg:col-span-1 rounded-2xl border border-hairline bg-surface p-6 flex flex-col items-center justify-center text-center">
                <RiskDial score={a.overall_risk_score} level={a.risk_level} size={148} pulse={a.risk_level === "HIGH"} />
                <span
                  className={`inline-flex items-center gap-1.5 mt-4 px-2.5 py-1 rounded-full border text-xs font-medium ${riskBgClass(
                    a.risk_level
                  )} ${riskColorClass(a.risk_level)}`}
                >
                  Overall risk — {a.risk_level}
                </span>
                <div className="mt-4 text-xs text-muted">
                  Failure probability{" "}
                  <span className="font-mono text-ink/90">{a.failure_probability.toFixed(0)}%</span>
                </div>
              </div>

              <div className="lg:col-span-2 rounded-2xl border border-hairline bg-surface p-6">
                <h2 className="font-display text-sm font-semibold mb-1 text-ink/90">Risk breakdown</h2>
                <p className="text-xs text-muted mb-2">Four dimensions the overall score is built from.</p>
                <div className="divide-y divide-hairline/60">
                  <RiskBar label="Delay probability" value={a.delay_probability} icon="⏰" />
                  <RiskBar label="Budget overrun probability" value={a.budget_overrun_probability} icon="💰" />
                  <RiskBar label="Team / resource risk" value={a.team_resource_risk} icon="👥" />
                  <RiskBar label="Technical / operational risk" value={a.technical_operational_risk} icon="⚠️" />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted mb-8">No assessment yet.</p>
          )}

          {a && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
              <div className="rounded-2xl border border-hairline bg-surface p-6">
                <h2 className="font-display text-sm font-semibold mb-4 text-ink/90">Main reasons</h2>
                <RankedList items={a.reasons} accent="#FF5C5C" />
              </div>
              <div className="rounded-2xl border border-hairline bg-surface p-6">
                <h2 className="font-display text-sm font-semibold mb-4 text-ink/90">Recommended actions</h2>
                <RankedList items={a.recommendations} accent="#29C48A" />
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-hairline bg-surface p-6 mb-8">
            <h2 className="font-display text-sm font-semibold mb-4 text-ink/90">Risk over time</h2>
            <TrendChart history={history} />
          </div>

          <div className="pt-2 pb-10">
            <button onClick={handleDelete} className="text-xs text-muted hover:text-riskhigh transition-colors">
              Delete project
            </button>
          </div>
        </>
      )}
    </div>
  );
}
