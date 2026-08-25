import { Link } from "react-router-dom";
import RiskDial from "./RiskDial";
import { riskColorClass, riskBgClass } from "../riskUtils";

export default function ProjectCard({ project }) {
  const a = project.latest_assessment;
  const score = a?.overall_risk_score ?? 0;
  const level = a?.risk_level ?? "LOW";
  const topReason = a?.reasons?.[0];

  return (
    <Link
      to={`/projects/${project.id}`}
      className="group block rounded-2xl border border-hairline bg-surface hover:bg-surface2/70 shadow-card p-5 transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display font-semibold text-[15px] truncate">{project.name}</h3>
          <p className="text-xs text-muted mt-0.5">{project.manager || "Unassigned"}</p>
          <span
            className={`inline-flex items-center gap-1.5 mt-3 px-2 py-0.5 rounded-full border text-[11px] font-medium tracking-wide ${riskBgClass(
              level
            )} ${riskColorClass(level)}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {level} RISK
          </span>
        </div>
        <RiskDial score={score} level={level} size={76} pulse={level === "HIGH"} />
      </div>

      {topReason && (
        <p className="mt-4 text-xs text-muted leading-relaxed line-clamp-2">
          <span className="text-ink/70">Top driver — </span>
          {topReason}
        </p>
      )}

      <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between text-[11px] text-muted">
        <span>{project.progress_percent?.toFixed?.(0) ?? 0}% complete</span>
        <span className="group-hover:text-signal transition-colors">View details →</span>
      </div>
    </Link>
  );
}
