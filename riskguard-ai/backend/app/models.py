from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, default="")
    manager = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    # --- raw project features used by the risk engine ---
    days_elapsed = Column(Integer, default=0)
    days_total = Column(Integer, default=100)
    progress_percent = Column(Float, default=0)          # actual % complete
    planned_progress_percent = Column(Float, default=0)  # % complete expected by now
    milestone_delay_days = Column(Float, default=0)

    budget_planned = Column(Float, default=0)
    budget_spent = Column(Float, default=0)

    team_size = Column(Integer, default=1)
    team_capacity_hours = Column(Float, default=0)
    team_allocated_hours = Column(Float, default=0)      # -> workload %
    team_attrition_risk = Column(Float, default=0)       # 0-1

    critical_tasks_total = Column(Integer, default=0)
    critical_tasks_without_backup = Column(Integer, default=0)

    technical_complexity = Column(Float, default=1)      # 1-5
    requirement_change_frequency = Column(Float, default=0)  # changes/month
    open_blocking_issues = Column(Integer, default=0)

    history = relationship("RiskAssessment", back_populates="project", cascade="all, delete-orphan")


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

    overall_risk_score = Column(Float)
    risk_level = Column(String)

    delay_probability = Column(Float)
    budget_overrun_probability = Column(Float)
    team_resource_risk = Column(Float)
    technical_operational_risk = Column(Float)
    failure_probability = Column(Float)

    reasons = Column(JSON)
    recommendations = Column(JSON)

    project = relationship("Project", back_populates="history")
