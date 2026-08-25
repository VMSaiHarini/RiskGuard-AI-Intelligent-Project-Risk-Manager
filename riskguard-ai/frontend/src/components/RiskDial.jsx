import { riskColor } from "../riskUtils";

/**
 * The signature element of the app: a mission-control style radial dial.
 * A 270-degree arc sweeps from the bottom-left to bottom-right, colored by
 * risk level, with the score printed in mono digits at the center. High-risk
 * dials get a faint pulsing ring to draw the eye, like a live alert console.
 */
export default function RiskDial({ score = 0, level = "LOW", size = 132, label, pulse = false }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.75; // 270 degrees of the circle is the active track
  const arcLength = circumference * arcFraction;
  const filled = (Math.min(100, Math.max(0, score)) / 100) * arcLength;
  const color = riskColor(level);
  const rotation = 135; // start angle so the gap sits at the bottom

  return (
    <div className="relative inline-flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      {pulse && (
        <span
          className="absolute inset-0 rounded-full animate-pulsering"
          style={{ boxShadow: `0 0 0 2px ${color}55` }}
          aria-hidden="true"
        />
      )}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#1B222E"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={arcLength - filled}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          style={{
            transition: "stroke-dashoffset 900ms cubic-bezier(0.16,1,0.3,1), stroke 400ms ease",
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono font-semibold" style={{ fontSize: size * 0.24, color }}>
          {Math.round(score)}
          <span className="text-sm align-top">%</span>
        </span>
        {label && <span className="text-[10px] tracking-widest uppercase text-muted mt-0.5">{label}</span>}
      </div>
    </div>
  );
}
