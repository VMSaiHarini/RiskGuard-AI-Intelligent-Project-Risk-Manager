import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-hairline bg-surface2 px-3 py-2 text-xs shadow-card">
      <div className="text-muted mb-1">{fmtTime(label)}</div>
      <div className="font-mono text-ink">{payload[0].value.toFixed(1)}% risk</div>
    </div>
  );
}

export default function TrendChart({ history = [] }) {
  if (history.length < 2) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-muted border border-dashed border-hairline rounded-xl">
        Run at least two assessments to see the risk trend over time.
      </div>
    );
  }

  const data = history.map((h) => ({
    time: h.created_at,
    score: h.overall_risk_score,
  }));

  return (
    <div className="h-48 -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#1B222E" vertical={false} />
          <XAxis
            dataKey="time"
            tickFormatter={fmtTime}
            stroke="#8993A3"
            tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            axisLine={{ stroke: "#232B38" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#8993A3"
            tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#4C8DFF"
            strokeWidth={2}
            dot={{ r: 3, fill: "#4C8DFF", strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
