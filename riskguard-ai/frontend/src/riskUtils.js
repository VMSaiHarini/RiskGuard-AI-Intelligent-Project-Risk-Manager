export function riskColor(level) {
  switch ((level || "").toUpperCase()) {
    case "HIGH":
      return "#FF5C5C";
    case "MEDIUM":
      return "#F5A623";
    case "LOW":
      return "#29C48A";
    default:
      return "#8993A3";
  }
}

export function riskColorClass(level) {
  switch ((level || "").toUpperCase()) {
    case "HIGH":
      return "text-riskhigh";
    case "MEDIUM":
      return "text-riskmed";
    case "LOW":
      return "text-risklow";
    default:
      return "text-muted";
  }
}

export function riskBgClass(level) {
  switch ((level || "").toUpperCase()) {
    case "HIGH":
      return "bg-riskhigh/10 border-riskhigh/30";
    case "MEDIUM":
      return "bg-riskmed/10 border-riskmed/30";
    case "LOW":
      return "bg-risklow/10 border-risklow/30";
    default:
      return "bg-surface2 border-hairline";
  }
}

export function levelFromScore(score) {
  if (score >= 70) return "HIGH";
  if (score >= 40) return "MEDIUM";
  return "LOW";
}
