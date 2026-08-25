# 🛡️ RiskGuard AI — Intelligent Project Risk Manager

RiskGuard AI continuously evaluates software/AI/business projects and turns
raw project data into three things a manager can actually act on:

1. **Predict** — an overall risk score (0-100) plus four sub-scores: delay
   probability, budget overrun probability, team/resource risk, and
   technical/operational risk. A `DecisionTreeRegressor`, trained on a
   synthetic 5,000-project dataset, drives the ML "failure probability"
   headline number.
2. **Explain** — ranked, plain-English reasons behind the score
   ("Milestones are already delayed by 6 days", "Team workload is 35% above
   capacity"...).
3. **Prevent** — ranked, concrete recommended actions ("Reallocate 2
   developers", "Move the milestone by 5 days"...).

A lightweight **monitoring agent** compares each new assessment to the
previous one and narrates the change over time, e.g.:

> Risk increased from 54% to 78% for 'Aurora Platform Migration' because
> team workload is 40% above available capacity and budget consumption is
> 43% ahead of actual progress. I recommend reviewing the current budget
> and freezing non-essential spend; assigning backup owners to the 5
> critical tasks without coverage.

```
User → Project data → AI Risk Engine → Prediction → Explanation → Recommendation → Monitoring Agent
```

## Stack

- **Backend**: FastAPI, SQLAlchemy (SQLite by default), scikit-learn
- **Frontend**: React (Vite), Tailwind CSS, Recharts, React Router
- **AI module**: `backend/app/model.py` (prediction), `explain.py`
  (reasons), `recommend.py` (actions), `agent.py` (monitoring narration)

## Project structure

```
riskguard-ai/
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI routes
│   │   ├── model.py         # feature engineering + Decision Tree risk engine
│   │   ├── explain.py        # ranked, human-readable risk reasons
│   │   ├── recommend.py      # ranked, actionable recommendations
│   │   ├── agent.py          # week-over-week monitoring narration
│   │   ├── models.py         # SQLAlchemy ORM (Project, RiskAssessment)
│   │   ├── schemas.py        # Pydantic request/response models
│   │   └── database.py       # SQLite session/engine setup
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/            # Dashboard, NewProject, ProjectDetail
    │   ├── components/       # RiskDial, RiskBar, MonitorBanner, TrendChart...
    │   ├── api.js             # backend API client
    │   └── riskUtils.js       # risk color/level helpers
    └── package.json
```

## Run locally

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The first request trains the Decision Tree model on the synthetic dataset
and caches it to `app/model.joblib` (only happens once). The API is now
live at `http://localhost:8000` — interactive docs at
`http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. In dev, Vite proxies `/api/*` to
`http://localhost:8000` (see `vite.config.js`), so no extra configuration
is needed.

### 3. Try it

1. Click **New project**, fill in the form (defaults are pre-filled with a
   realistic mid-project scenario) and submit — RiskGuard runs its first
   Predict → Explain → Prevent pass immediately.
2. Open the project, tweak the numbers via **Edit data** to simulate a
   worsening or improving week, and click **Save & re-assess**.
3. Watch the **RiskGuard Agent** banner narrate the change, and the trend
   chart plot the risk score over each assessment.

## Deploying

- **Backend**: any host that runs a Python ASGI app (Render, Railway,
  Fly.io, a plain VM with `uvicorn`/`gunicorn`). Point `DATABASE_URL` at a
  managed Postgres instance for production instead of the default SQLite
  file.
- **Frontend**: `npm run build` produces a static `dist/` folder deployable
  to Vercel, Netlify, Cloudflare Pages, or any static host. Set
  `VITE_API_URL` to your deployed backend's URL before building.

## Extending the AI module

The sub-risk formulas in `model.py` / `compute_sub_risks()` are
intentionally rule-based and readable — swap in your own weights, or
replace them with models trained on your real 5,000-project dataset by
changing `generate_synthetic_dataset()` to load your CSV instead. The
`FEATURE_NAMES` list and `engineer_features()` function are the single
place to add new signals (e.g. code churn, sprint velocity, vendor risk).
