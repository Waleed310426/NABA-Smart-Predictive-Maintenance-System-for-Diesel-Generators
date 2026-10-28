"""نموذج المولد — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Generator(Base):
    __tablename__ = "generators"

    generator_id:     Mapped[str]      = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id:         Mapped[str]      = mapped_column(String(36), nullable=True)
    name:             Mapped[str]      = mapped_column(String(100), nullable=False)
    location:         Mapped[str]      = mapped_column(String(200), nullable=False)
    latitude:         Mapped[float]    = mapped_column(Float, nullable=True)
    longitude:        Mapped[float]    = mapped_column(Float, nullable=True)
    model:            Mapped[str]      = mapped_column(String(50),  nullable=False, default="Perkins")
    capacity_kva:     Mapped[float]    = mapped_column(Float, nullable=False)
    serial_number:    Mapped[str]      = mapped_column(String(50),  unique=True, nullable=True)
    install_date:     Mapped[datetime] = mapped_column(DateTime, nullable=True)
    warranty_expires: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    avg_daily_hours:  Mapped[float]    = mapped_column(Float, default=20.0)
    device_token:     Mapped[str]      = mapped_column(String(255), unique=True, nullable=False)
    is_active:        Mapped[bool]     = mapped_column(Boolean, default=True)
    subscription_plan:Mapped[str]      = mapped_column(String(20),  default="basic")
    created_at:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    readings:      Mapped[list["SensorReading"]] = relationship("SensorReading", back_populates="generator", lazy="selectin")
    predictions:   Mapped[list["Prediction"]] = relationship("Prediction",    back_populates="generator", lazy="selectin")
    alerts:        Mapped[list["Alert"]] = relationship("Alert",         back_populates="generator", lazy="selectin")
    maintenance_logs: Mapped[list["MaintenanceLog"]] = relationship("MaintenanceLog", back_populates="generator", lazy="selectin")
