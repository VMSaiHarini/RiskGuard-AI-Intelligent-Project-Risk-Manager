import { riskColor, levelFromScore } from "../riskUtils";

export default function RiskBar({ label, value = 0, icon }) {
  const color = riskColor(levelFromScore(value));
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-ink/90 flex items-center gap-2">
          {icon && <span className="text-base leading-none">{icon}</span>}
          {label}
        </span>
        <span className="font-mono text-sm" style={{ color }}>
          {value.toFixed(0)}%
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-surface2 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
            background: color,
            transition: "width 700ms cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </div>
    </div>
  );
}
