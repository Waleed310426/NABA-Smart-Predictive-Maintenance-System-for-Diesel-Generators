"""Pydantic Schemas للمولدات"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


class GeneratorBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    location: str = Field(..., min_length=2, max_length=200)
    model: str = Field(default="Perkins")
    capacity_kva: float = Field(..., gt=0)
    serial_number: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    avg_daily_hours: float = Field(default=20.0, ge=0, le=24)
    subscription_plan: str = Field(default="basic")


class GeneratorCreate(GeneratorBase):
    device_token: str = Field(..., min_length=10)
    owner_id: Optional[UUID] = None


class GeneratorUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    capacity_kva: Optional[float] = None
    avg_daily_hours: Optional[float] = None
    is_active: Optional[bool] = None


class GeneratorResponse(GeneratorBase):
    generator_id: UUID
    device_token: str
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class GeneratorStatusResponse(BaseModel):
    generator_id: UUID
    name: str
    location: str
    is_online: bool
    risk_class: int = 0
    risk_probability: float = 0.0
    predicted_cause: Optional[str] = None
    recommended_action: Optional[str] = None
    latest_reading: Optional[dict] = None
    last_seen: Optional[datetime] = None
