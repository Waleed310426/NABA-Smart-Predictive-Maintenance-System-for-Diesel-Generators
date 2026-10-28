"""نموذج أوامر العمل"""
import uuid
from datetime import datetime, date
from sqlalchemy import String, Boolean, DateTime, Date, Float, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class WorkOrder(Base):
    __tablename__ = "work_orders"

    order_id:        Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title:           Mapped[str] = mapped_column(String(200), nullable=False)
    description:     Mapped[str] = mapped_column(Text, nullable=True)
    generator_id:    Mapped[str] = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False)
    generator_name:  Mapped[str] = mapped_column(String(100), nullable=True)
    alert_id:        Mapped[str] = mapped_column(String(36), nullable=True)
    assigned_to_id:  Mapped[str] = mapped_column(String(36), nullable=True)
    assigned_to_name:Mapped[str] = mapped_column(String(100), nullable=True)
    created_by_id:   Mapped[str] = mapped_column(String(36), nullable=True)
    created_by_name: Mapped[str] = mapped_column(String(100), nullable=True)
    priority:        Mapped[str] = mapped_column(String(20), default="medium")   # low / medium / high / critical
    status:          Mapped[str] = mapped_column(String(20), default="open")     # open / in_progress / done / cancelled
    order_type:      Mapped[str] = mapped_column(String(30), default="corrective") # corrective / preventive / inspection
    scheduled_date:  Mapped[date]= mapped_column(Date, nullable=True)
    due_date:        Mapped[date]= mapped_column(Date, nullable=True)
    completed_date:  Mapped[date]= mapped_column(Date, nullable=True)
    technician_notes:Mapped[str] = mapped_column(Text, nullable=True)
    parts_used:      Mapped[str] = mapped_column(Text, nullable=True)
    labor_cost:      Mapped[float] = mapped_column(Float, default=0.0)
    parts_cost:      Mapped[float] = mapped_column(Float, default=0.0)
    estimated_hours: Mapped[float] = mapped_column(Float, nullable=True)
    actual_hours:    Mapped[float] = mapped_column(Float, nullable=True)
    created_at:      Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at:      Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)