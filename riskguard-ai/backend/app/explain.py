"""
Explain layer: converts numeric risk drivers into ranked, human-readable
reasons. Each candidate reason carries a `weight` (how much it's hurting the
project right now) so we can surface only the ones that actually matter,
ordered the way a manager reading a report would expect.
"""


def _fmt_pct(v):
    return f"{v:.0f}%"


def build_reasons(derived: dict, sub_risks: dict, max_reasons: int = 5) -> list:
    candidates = []  # (weight, text)

    sv = derived["schedule_variance"]
    if sv > 3:
        candidates.append((sv * 2.0, f"Progress is {_fmt_pct(sv)} behind the planned schedule"))

    md = derived["milestone_delay_days"]
    if md > 0.5:
        candidates.append((md * 3.0, f"Milestones are already delayed by {md:.0f} day(s)"))

    bv = derived["budget_variance"]
    if bv > 3:
        candidates.append((bv * 2.0, f"Budget consumption is {_fmt_pct(bv)} ahead of actual progress"))

    bc = derived["budget_consumption_pct"]
    if bc > 85:
        candidates.append((bc * 0.9, f"{_fmt_pct(bc)} of the budget has already been consumed"))

    wl = derived["workload_overload_pct"]
    if wl > 5:
        candidates.append((wl * 2.6, f"Team workload is {_fmt_pct(wl)} above available capacity"))

    ar = derived["team_attrition_risk"]
    if ar > 0.2:
        candidates.append((ar * 90, f"Team attrition risk is elevated ({_fmt_pct(ar*100)})"))

    bg = derived["backup_gap_ratio"]
    crit_total = derived.get("_crit_total", 0)
    crit_gap = derived.get("_crit_no_backup", 0)
    if bg > 0.15 and crit_total > 0:
        candidates.append((bg * 90, f"{crit_gap} of {crit_total} critical tasks have no backup resource"))

    tc = derived["technical_complexity"]
    if tc >= 4:
        candidates.append((tc * 8, f"Technical complexity is high (rated {tc:.0f}/5)"))

    rc = derived["requirement_change_freq"]
    if rc > 2:
        candidates.append((rc * 6, f"Requirements are changing frequently ({rc:.1f} changes/month)"))

    obi = derived["open_blocking_issues"]
    if obi >= 1:
        candidates.append((obi * 12, f"{int(obi)} blocking issue(s) are currently open"))

    if not candidates:
        return ["No significant risk drivers detected - project is tracking to plan"]

    candidates.sort(key=lambda c: c[0], reverse=True)
    return [text for _, text in candidates[:max_reasons]]
