from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ProjectBase(BaseModel):
    name: str
    description: str = ""
    manager: str = ""

    days_elapsed: int = 0
    days_total: int = 100
    progress_percent: float = Field(0, ge=0, le=100)
    planned_progress_percent: float = Field(0, ge=0, le=100)
    milestone_delay_days: float = 0

    budget_planned: float = 0
    budget_spent: float = 0

    team_size: int = 1
    team_capacity_hours: float = 0
    team_allocated_hours: float = 0
    team_attrition_risk: float = Field(0, ge=0, le=1)

    critical_tasks_total: int = 0
    critical_tasks_without_backup: int = 0

    technical_complexity: float = Field(1, ge=1, le=5)
    requirement_change_frequency: float = 0
    open_blocking_issues: int = 0


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectOut(ProjectBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class RiskAssessmentOut(BaseModel):
    id: int
    project_id: int
    created_at: datetime
    overall_risk_score: float
    risk_level: str
    delay_probability: float
    budget_overrun_probability: float
    team_resource_risk: float
    technical_operational_risk: float
    failure_probability: float
    reasons: List[str]
    recommendations: List[str]

    class Config:
        from_attributes = True


class ProjectWithLatestRisk(ProjectOut):
    latest_assessment: Optional[RiskAssessmentOut] = None


class MonitorReport(BaseModel):
    project_id: int
    project_name: str
    has_history: bool
    message: str
    previous_score: Optional[float] = None
    current_score: Optional[float] = None
    delta: Optional[float] = None
    trend: Optional[str] = None
