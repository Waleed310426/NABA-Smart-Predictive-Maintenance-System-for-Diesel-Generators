"""Pydantic Schemas لقطع الغيار"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SparePartCreate(BaseModel):
    part_number: str
    name: str
    name_en: Optional[str] = None
    category: str = "general"
    description: Optional[str] = None
    quantity: int = 0
    min_quantity: int = 2
    unit_price: float = 0.0
    currency: str = "IQD"
    supplier: Optional[str] = None
    location: Optional[str] = None
    compatible_models: Optional[str] = None


class SparePartUpdate(BaseModel):
    part_number: Optional[str] = None
    name: Optional[str] = None
    name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    quantity: Optional[int] = None
    min_quantity: Optional[int] = None
    unit_price: Optional[float] = None
    currency: Optional[str] = None
    supplier: Optional[str] = None
    location: Optional[str] = None
    compatible_models: Optional[str] = None
    is_active: Optional[bool] = None
    last_restock: Optional[datetime] = None


class SparePartResponse(BaseModel):
    part_id: str
    part_number: str
    name: str
    name_en: Optional[str] = None
    category: str
    description: Optional[str] = None
    quantity: int
    min_quantity: int
    unit_price: float
    currency: str
    supplier: Optional[str] = None
    location: Optional[str] = None
    compatible_models: Optional[str] = None
    is_active: bool
    last_restock: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
