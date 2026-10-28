"""Pydantic Schemas للقراءات"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class SensorReadingCreate(BaseModel):
    generator_id: UUID
    timestamp: Optional[datetime] = None

    coolant_temp: Optional[float] = Field(None, ge=-50, le=200)
    oil_temp: Optional[float] = Field(None, ge=-50, le=200)
    oil_pressure: Optional[float] = Field(None, ge=0, le=20)
    vibration_x: Optional[float] = None
    vibration_y: Optional[float] = None
    vibration_z: Optional[float] = None
    vibration_rms: Optional[float] = Field(None, ge=0)
    current_amp: Optional[float] = Field(None, ge=0, le=1000)
    voltage_v: Optional[float] = Field(None, ge=0, le=500)
    frequency_hz: Optional[float] = Field(None, ge=0, le=100)
    fuel_level_pct: Optional[float] = Field(None, ge=0, le=100)
    exhaust_quality: Optional[float] = None
    running_hours: Optional[float] = Field(None, ge=0)
    rpm: Optional[int] = Field(None, ge=0, le=10000)
    is_offline_sync: bool = False


class BulkReadingCreate(BaseModel):
    readings: List[SensorReadingCreate]


class SensorReadingResponse(SensorReadingCreate):
    reading_id: int
    timestamp: datetime
    data_quality: int = 100

    class Config:
        from_attributes = True


class IngestResponse(BaseModel):
    status: str
    reading_id: int
    risk_class: int
    risk_probability: float
    message: Optional[str] = None
