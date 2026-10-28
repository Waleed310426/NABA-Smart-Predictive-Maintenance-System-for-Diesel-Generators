"""Pydantic Schemas للتنبيهات"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class AlertResponse(BaseModel):
    alert_id: int
    generator_id: UUID
    timestamp: datetime
    severity: str
    title: str
    message_ar: str
    sent_whatsapp: bool
    sent_sms: bool
    acknowledged: bool
    acknowledged_at: Optional[datetime] = None
    response_time_minutes: Optional[int] = None
    escalated: bool
    escalation_level: int

    class Config:
        from_attributes = True


class AcknowledgeRequest(BaseModel):
    note: Optional[str] = None


class MaintenanceLogCreate(BaseModel):
    generator_id: UUID
    alert_id: Optional[int] = None
    visit_date: str
    technician_name: Optional[str] = None
    issue_found: str
    action_taken: str
    parts_replaced: Optional[list] = None
    labor_cost_usd: Optional[float] = None
    parts_cost_usd: Optional[float] = None
    total_cost_usd: Optional[float] = None
    prediction_was_correct: Optional[bool] = None
    prediction_accuracy_note: Optional[str] = None
    next_service_date: Optional[str] = None
    next_service_note: Optional[str] = None


class LoginRequest(BaseModel):
    phone: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    user_id: str
