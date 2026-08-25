"""
RiskGuard AI - core risk engine.

Two complementary layers, mirroring the "Predict -> Explain -> Prevent" pitch:

1. A DecisionTreeRegressor trained on a synthetic-but-realistic 5,000-project
   dataset predicts the OVERALL risk score (0-100) from raw project
   features. This is the "Predict" layer, and its feature_importances_ are
   reused by explain.py to drive the "Explain" layer.

2. Transparent, weighted rule formulas compute the four SUB-risk scores
   (delay / budget / team / technical). These stay rule-based on purpose:
   a project manager needs to trust *exactly* why a sub-score moved, and
   rules are auditable in a way a black-box model isn't. This is the same
   "Decision Tree + business rules" hybrid pattern used in the original
   5,000-project experiment this app extends.

The model is trained once on first import and cached to disk (model.joblib)
so subsequent server restarts are instant.
"""
import os
import numpy as np
import joblib
from sklearn.tree import DecisionTreeRegressor

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model.joblib")

FEATURE_NAMES = [
    "schedule_variance",       # planned% - actual% (positive = behind schedule)
    "milestone_delay_days",
    "budget_variance",         # spend% - actual progress% (positive = overspending relative to progress)
    "budget_consumption_pct",
    "workload_overload_pct",   # allocated/capacity - 100, floored at 0
    "team_attrition_risk",     # 0-1
    "backup_gap_ratio",        # critical tasks w/o backup / critical tasks total
    "technical_complexity",    # 1-5
    "requirement_change_freq", # changes / month
    "open_blocking_issues",
]


# ---------------------------------------------------------------------------
# Feature engineering
# ---------------------------------------------------------------------------
def engineer_features(p: dict) -> dict:
    """Turn raw project fields into the derived features the models use."""
    progress = p.get("progress_percent", 0) or 0
    planned = p.get("planned_progress_percent", 0) or 0
    budget_planned = max(p.get("budget_planned", 0) or 0, 1e-6)
    budget_spent = p.get("budget_spent", 0) or 0
    capacity = max(p.get("team_capacity_hours", 0) or 0, 1e-6)
    allocated = p.get("team_allocated_hours", 0) or 0
    crit_total = max(p.get("critical_tasks_total", 0) or 0, 0)
    crit_no_backup = p.get("critical_tasks_without_backup", 0) or 0

    budget_consumption_pct = (budget_spent / budget_planned) * 100
    workload_pct = (allocated / capacity) * 100 if capacity > 0 else 100

    return {
        "schedule_variance": planned - progress,
        "milestone_delay_days": p.get("milestone_delay_days", 0) or 0,
        "budget_variance": budget_consumption_pct - progress,
        "budget_consumption_pct": budget_consumption_pct,
        "workload_overload_pct": max(0.0, workload_pct - 100.0),
        "team_attrition_risk": p.get("team_attrition_risk", 0) or 0,
        "backup_gap_ratio": (crit_no_backup / crit_total) if crit_total > 0 else 0.0,
        "technical_complexity": p.get("technical_complexity", 1) or 1,
        "requirement_change_freq": p.get("requirement_change_frequency", 0) or 0,
        "open_blocking_issues": p.get("open_blocking_issues", 0) or 0,
        # extra context passed through for the explain/recommend layers
        "_progress": progress,
        "_planned": planned,
        "_workload_pct": workload_pct,
        "_crit_total": crit_total,
        "_crit_no_backup": crit_no_backup,
    }


def _vectorize(derived: dict) -> np.ndarray:
    return np.array([[derived[k] for k in FEATURE_NAMES]], dtype=float)


# ---------------------------------------------------------------------------
# Synthetic dataset generation (stand-in for the 5,000-project dataset)
# ---------------------------------------------------------------------------
def generate_synthetic_dataset(n: int = 5000, seed: int = 42):
    rng = np.random.default_rng(seed)

    schedule_variance = rng.normal(0, 12, n)                 # can be negative (ahead) or positive (behind)
    milestone_delay_days = np.clip(rng.exponential(3, n) - 1.5, -5, 60)
    budget_variance = rng.normal(0, 10, n)
    budget_consumption_pct = np.clip(rng.normal(55, 25, n), 0, 200)
    workload_overload_pct = np.clip(rng.exponential(8, n), 0, 100)
    team_attrition_risk = np.clip(rng.beta(1.5, 5, n), 0, 1)
    backup_gap_ratio = np.clip(rng.beta(1.2, 4, n), 0, 1)
    technical_complexity = rng.integers(1, 6, n).astype(float)
    requirement_change_freq = np.clip(rng.exponential(1.5, n), 0, 15)
    open_blocking_issues = rng.poisson(1.2, n).astype(float)

    X = np.column_stack([
        schedule_variance, milestone_delay_days, budget_variance,
        budget_consumption_pct, workload_overload_pct, team_attrition_risk,
        backup_gap_ratio, technical_complexity, requirement_change_freq,
        open_blocking_issues,
    ])

    # Ground-truth risk generating function: a weighted, saturating combination
    # of the risk drivers plus noise. This encodes domain knowledge about
    # which factors matter most (schedule & budget slippage dominate, then
    # resourcing, then technical/process risk).
    raw = (
        1.6 * np.clip(schedule_variance, 0, None)
        + 1.1 * np.clip(milestone_delay_days, 0, None)
        + 1.3 * np.clip(budget_variance, 0, None)
        + 0.25 * np.clip(budget_consumption_pct - 60, 0, None)
        + 1.4 * workload_overload_pct
        + 28 * team_attrition_risk
        + 30 * backup_gap_ratio
        + 5 * technical_complexity
        + 3.5 * requirement_change_freq
        + 6 * open_blocking_issues
    )
    noise = rng.normal(0, 6, n)
    risk_score = 100 / (1 + np.exp(-(raw - 90) / 35)) * 100 / 100  # squash smoothly
    # rescale to a believable 0-100 spread
    risk_score = np.clip((raw + noise) / 4.2, 0, 100)

    return X, risk_score


def train_model() -> DecisionTreeRegressor:
    X, y = generate_synthetic_dataset()
    tree = DecisionTreeRegressor(max_depth=6, min_samples_leaf=25, random_state=7)
    tree.fit(X, y)
    joblib.dump(tree, MODEL_PATH)
    return tree


def load_model() -> DecisionTreeRegressor:
    if os.path.exists(MODEL_PATH):
        try:
            return joblib.load(MODEL_PATH)
        except Exception:
            pass
    return train_model()


_MODEL = load_model()


def risk_level_for(score: float) -> str:
    if score >= 70:
        return "HIGH"
    if score >= 40:
        return "MEDIUM"
    return "LOW"


# ---------------------------------------------------------------------------
# Sub-risk formulas (transparent / rule-based, on purpose)
# ---------------------------------------------------------------------------
def compute_sub_risks(derived: dict) -> dict:
    delay = (
        2.2 * max(derived["schedule_variance"], 0)
        + 1.6 * max(derived["milestone_delay_days"], 0)
        + 4 * derived["open_blocking_issues"]
    )
    delay = float(np.clip(delay, 0, 100))

    budget = (
        1.8 * max(derived["budget_variance"], 0)
        + 0.35 * max(derived["budget_consumption_pct"] - 60, 0)
    )
    budget = float(np.clip(budget, 0, 100))

    team = (
        1.5 * derived["workload_overload_pct"]
        + 45 * derived["team_attrition_risk"]
        + 35 * derived["backup_gap_ratio"]
    )
    team = float(np.clip(team, 0, 100))

    technical = (
        10 * derived["technical_complexity"]
        + 5 * derived["requirement_change_freq"]
        + 9 * derived["open_blocking_issues"]
        + 20 * derived["backup_gap_ratio"]
    )
    technical = float(np.clip(technical, 0, 100))

    return {
        "delay_probability": round(delay, 1),
        "budget_overrun_probability": round(budget, 1),
        "team_resource_risk": round(team, 1),
        "technical_operational_risk": round(technical, 1),
    }


SUB_RISK_WEIGHTS = {
    "delay_probability": 0.30,
    "budget_overrun_probability": 0.25,
    "team_resource_risk": 0.25,
    "technical_operational_risk": 0.20,
}


def predict(features: dict) -> dict:
    """
    Full prediction pass.

    overall_risk_score: a transparent weighted average of the four sub-risks.
        Kept rule-based on purpose so the headline number always agrees with
        the "reasons" a manager sees - a black-box score that contradicts its
        own explanation destroys trust in the tool.
    failure_probability: the ML layer. The DecisionTreeRegressor (trained on
        the 5,000-project-style synthetic dataset) predicts a probability of
        outright failure from raw features, then we blend in the worst
        single sub-risk, since one catastrophic dimension (e.g. zero backup
        on critical tasks) can sink a project even if the average looks fine.
    """
    derived = engineer_features(features)
    sub_risks = compute_sub_risks(derived)

    overall = sum(sub_risks[k] * w for k, w in SUB_RISK_WEIGHTS.items())
    overall = float(np.clip(overall, 0, 100))

    x = _vectorize(derived)
    ml_score = float(np.clip(_MODEL.predict(x)[0], 0, 100))
    failure_probability = float(np.clip(
        0.55 * ml_score + 0.45 * max(sub_risks.values()), 0, 100
    ))

    importances = dict(zip(FEATURE_NAMES, _MODEL.feature_importances_.tolist()))

    return {
        "derived": derived,
        "overall_risk_score": round(overall, 1),
        "risk_level": risk_level_for(overall),
        "failure_probability": round(failure_probability, 1),
        "ml_predicted_score": round(ml_score, 1),
        "feature_importances": importances,
        **sub_risks,
    }
