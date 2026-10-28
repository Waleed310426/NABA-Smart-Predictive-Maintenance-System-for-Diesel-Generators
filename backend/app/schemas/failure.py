"""Pydantic Schemas للأعطال"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FailureCreate(BaseModel):
    generator_id: str
    generator_name: Optional[str] = None
    failure_time: Optional[datetime] = None
    failure_type: str
    component: Optional[str] = None
    description: Optional[str] = None
    root_cause: Optional[str] = None
    severity: Optional[str] = "major"


class FailureUpdate(BaseModel):
    resolved_time: Optional[datetime] = None
    downtime_hours: Optional[float] = None
    is_resolved: Optional[bool] = None
    repair_cost: Optional[float] = None
    parts_replaced: Optional[str] = None
    repaired_by: Optional[str] = None
    work_order_id: Optional[str] = None
    notes: Optional[str] = None


class FailureResponse(BaseModel):
    failure_id: str
    generator_id: str
    generator_name: Optional[str] = None
    failure_time: datetime
    resolved_time: Optional[datetime] = None
    downtime_hours: Optional[float] = None
    failure_type: str
    component: Optional[str] = None
    description: Optional[str] = None
    root_cause: Optional[str] = None
    ai_predicted: bool
    ai_prediction_id: Optional[str] = None
    prediction_accuracy: Optional[float] = None
    repair_cost: float
    parts_replaced: Optional[str] = None
    repaired_by: Optional[str] = None
    work_order_id: Optional[str] = None
    severity: str
    is_resolved: bool
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
