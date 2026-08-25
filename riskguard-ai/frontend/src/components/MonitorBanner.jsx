const trendMeta = {
  up: { icon: "▲", color: "text-riskhigh" },
  down: { icon: "▼", color: "text-risklow" },
  flat: { icon: "■", color: "text-riskmed" },
  baseline: { icon: "●", color: "text-signal" },
};

export default function MonitorBanner({ report, loading }) {
  if (loading) {
    return (
      <div className="rounded-xl border border-hairline bg-surface px-4 py-3.5 text-sm text-muted animate-pulse">
        Checking on this project…
      </div>
    );
  }
  if (!report) return null;

  const meta = trendMeta[report.trend] || trendMeta.baseline;

  return (
    <div className="rounded-xl border border-signal/25 bg-signal/[0.06] px-4 py-3.5 flex gap-3 items-start">
      <span className={`font-mono text-sm mt-0.5 ${meta.color}`} aria-hidden="true">
        {meta.icon}
      </span>
      <div>
        <div className="text-[11px] uppercase tracking-widest text-signal/80 mb-1">RiskGuard Agent</div>
        <p className="text-sm text-ink/90 leading-relaxed">{report.message}</p>
      </div>
    </div>
  );
}
