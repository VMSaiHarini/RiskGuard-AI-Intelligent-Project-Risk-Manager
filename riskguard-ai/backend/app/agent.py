"""
Monitoring agent: the piece that makes RiskGuard feel like an agent rather
than a one-shot model. Given a project's assessment history it produces a
narrated status update, e.g.:

  "Risk increased from 54% to 78% this week because three critical tasks
   are delayed. I recommend reallocating one team member and reviewing
   the deadline."
"""


def build_monitor_report(project_name: str, history: list) -> dict:
    """history: list of RiskAssessment ORM rows ordered oldest -> newest."""
    if len(history) == 0:
        return {
            "has_history": False,
            "message": f"No assessments yet for '{project_name}'. Run an assessment to start monitoring.",
            "previous_score": None,
            "current_score": None,
            "delta": None,
            "trend": None,
        }

    if len(history) == 1:
        latest = history[-1]
        return {
            "has_history": True,
            "message": (
                f"Baseline established for '{project_name}': risk is {latest.overall_risk_score:.0f}% "
                f"({latest.risk_level}). I'll track how this moves as new data comes in."
            ),
            "previous_score": None,
            "current_score": latest.overall_risk_score,
            "delta": None,
            "trend": "baseline",
        }

    previous, latest = history[-2], history[-1]
    delta = latest.overall_risk_score - previous.overall_risk_score

    if delta > 3:
        trend = "up"
        direction = "increased"
    elif delta < -3:
        trend = "down"
        direction = "decreased"
    else:
        trend = "flat"
        direction = "held steady"

    top_reasons = (latest.reasons or [])[:2]
    reason_clause = ""
    if top_reasons and trend != "flat":
        joined = " and ".join(r[0].lower() + r[1:] for r in top_reasons)
        reason_clause = f" because {joined}"

    top_actions = (latest.recommendations or [])[:2]
    action_clause = ""
    if top_actions and trend == "up":
        joined = "; ".join(a[0].lower() + a[1:] for a in top_actions)
        action_clause = f" I recommend {joined}."
    elif trend == "down":
        action_clause = " Keep up the current corrective actions."

    if trend == "flat":
        message = (
            f"Risk for '{project_name}' held steady at {latest.overall_risk_score:.0f}% "
            f"({latest.risk_level}) since the last check."
        )
    else:
        message = (
            f"Risk {direction} from {previous.overall_risk_score:.0f}% to "
            f"{latest.overall_risk_score:.0f}% for '{project_name}'{reason_clause}.{action_clause}"
        )

    return {
        "has_history": True,
        "message": message.strip(),
        "previous_score": previous.overall_risk_score,
        "current_score": latest.overall_risk_score,
        "delta": round(delta, 1),
        "trend": trend,
    }
