"""
Prevent layer: maps risk drivers to concrete, actionable recommendations.
This is the piece that turns RiskGuard from a scoring model into a manager's
assistant - "what should I do right now?" rather than just "how bad is it?".
"""


def build_recommendations(derived: dict, sub_risks: dict, max_items: int = 5) -> list:
    candidates = []  # (priority, text)

    wl = derived["workload_overload_pct"]
    if wl > 25:
        extra = max(1, round(wl / 25))
        candidates.append((wl, f"Reallocate {extra} additional developer(s) to relieve team overload"))
    elif wl > 5:
        candidates.append((wl, "Rebalance task assignments - the team is mildly over capacity"))

    bg = derived["backup_gap_ratio"]
    crit_gap = derived.get("_crit_no_backup", 0)
    if bg > 0.15 and crit_gap > 0:
        candidates.append((bg * 90, f"Assign backup owners to the {int(crit_gap)} critical task(s) without coverage"))

    sv = derived["schedule_variance"]
    md = derived["milestone_delay_days"]
    if sv > 15 or md > 5:
        shift = max(3, round(max(sv, md) / 3))
        candidates.append(((sv + md), f"Prioritize critical-path tasks and consider moving the next milestone by ~{shift} days"))
    elif sv > 3:
        candidates.append((sv * 2, "Prioritize critical-path tasks to close the schedule gap"))

    bv = derived["budget_variance"]
    bc = derived["budget_consumption_pct"]
    if bv > 10 or bc > 90:
        candidates.append((bv + bc * 0.3, "Review the current budget and freeze non-essential spend"))
    elif bv > 3:
        candidates.append((bv * 1.5, "Review budget burn rate against the delivery plan"))

    ar = derived["team_attrition_risk"]
    if ar > 0.3:
        candidates.append((ar * 90, "Check in with key team members - attrition risk is elevated"))

    obi = derived["open_blocking_issues"]
    if obi >= 1:
        candidates.append((obi * 15, f"Escalate and resolve the {int(obi)} open blocking issue(s) this week"))

    rc = derived["requirement_change_freq"]
    if rc > 3:
        candidates.append((rc * 6, "Freeze scope for the current sprint/phase to reduce churn"))

    tc = derived["technical_complexity"]
    if tc >= 4:
        candidates.append((tc * 7, "Schedule a technical review to de-risk the most complex components"))

    if not candidates:
        return ["Keep monitoring - no corrective action needed this cycle"]

    candidates.sort(key=lambda c: c[0], reverse=True)
    # de-duplicate while preserving order
    seen, out = set(), []
    for _, text in candidates:
        if text not in seen:
            seen.add(text)
            out.append(text)
        if len(out) >= max_items:
            break
    return out
