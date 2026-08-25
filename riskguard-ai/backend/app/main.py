from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, model as risk_model, explain, recommend, agent
from .database import engine, get_db, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RiskGuard AI",
    description="Intelligent Project Risk Manager - Predict, Explain, Prevent.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _project_to_features(p: models.Project) -> dict:
    return {c.name: getattr(p, c.name) for c in p.__table__.columns}


def _run_assessment(db: Session, project: models.Project) -> models.RiskAssessment:
    features = _project_to_features(project)
    result = risk_model.predict(features)
    reasons = explain.build_reasons(result["derived"], result)
    recommendations = recommend.build_recommendations(result["derived"], result)

    assessment = models.RiskAssessment(
        project_id=project.id,
        overall_risk_score=result["overall_risk_score"],
        risk_level=result["risk_level"],
        delay_probability=result["delay_probability"],
        budget_overrun_probability=result["budget_overrun_probability"],
        team_resource_risk=result["team_resource_risk"],
        technical_operational_risk=result["technical_operational_risk"],
        failure_probability=result["failure_probability"],
        reasons=reasons,
        recommendations=recommendations,
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return assessment


@app.get("/")
def root():
    return {"service": "RiskGuard AI", "status": "ok"}


# --------------------------------------------------------------------------
# Projects CRUD
# --------------------------------------------------------------------------
@app.post("/projects", response_model=schemas.ProjectOut)
def create_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    project = models.Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    # auto-run a first assessment so the dashboard has data immediately
    _run_assessment(db, project)
    return project


@app.get("/projects", response_model=List[schemas.ProjectWithLatestRisk])
def list_projects(db: Session = Depends(get_db)):
    projects = db.query(models.Project).order_by(models.Project.created_at.desc()).all()
    out = []
    for p in projects:
        latest = (
            db.query(models.RiskAssessment)
            .filter(models.RiskAssessment.project_id == p.id)
            .order_by(models.RiskAssessment.created_at.desc())
            .first()
        )
        item = schemas.ProjectWithLatestRisk.model_validate(p)
        item.latest_assessment = schemas.RiskAssessmentOut.model_validate(latest) if latest else None
        out.append(item)
    return out


@app.get("/projects/{project_id}", response_model=schemas.ProjectWithLatestRisk)
def get_project(project_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    latest = (
        db.query(models.RiskAssessment)
        .filter(models.RiskAssessment.project_id == p.id)
        .order_by(models.RiskAssessment.created_at.desc())
        .first()
    )
    item = schemas.ProjectWithLatestRisk.model_validate(p)
    item.latest_assessment = schemas.RiskAssessmentOut.model_validate(latest) if latest else None
    return item


@app.put("/projects/{project_id}", response_model=schemas.ProjectOut)
def update_project(project_id: int, payload: schemas.ProjectUpdate, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    for k, v in payload.model_dump().items():
        setattr(p, k, v)
    db.commit()
    db.refresh(p)
    return p


@app.delete("/projects/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    db.delete(p)
    db.commit()
    return {"deleted": True}


# --------------------------------------------------------------------------
# Risk assessment (Predict + Explain + Prevent)
# --------------------------------------------------------------------------
@app.post("/projects/{project_id}/assess", response_model=schemas.RiskAssessmentOut)
def assess_project(project_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    return _run_assessment(db, p)


@app.get("/projects/{project_id}/history", response_model=List[schemas.RiskAssessmentOut])
def project_history(project_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    return (
        db.query(models.RiskAssessment)
        .filter(models.RiskAssessment.project_id == project_id)
        .order_by(models.RiskAssessment.created_at.asc())
        .all()
    )


# --------------------------------------------------------------------------
# Monitoring agent
# --------------------------------------------------------------------------
@app.get("/projects/{project_id}/monitor", response_model=schemas.MonitorReport)
def monitor_project(project_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    history = (
        db.query(models.RiskAssessment)
        .filter(models.RiskAssessment.project_id == project_id)
        .order_by(models.RiskAssessment.created_at.asc())
        .all()
    )
    report = agent.build_monitor_report(p.name, history)
    return schemas.MonitorReport(project_id=project_id, project_name=p.name, **report)
