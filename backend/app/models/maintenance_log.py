"""نموذج سجل الصيانة — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime, date
from sqlalchemy import Integer, BigInteger, Boolean, DateTime, Date, ForeignKey, String, Text, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"

    log_id:          Mapped[int]  = mapped_column(Integer, primary_key=True, autoincrement=True)
    generator_id:    Mapped[str]  = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False, index=True)
    alert_id:        Mapped[int]  = mapped_column(BigInteger, ForeignKey("alerts.alert_id"), nullable=True)

    visit_date:       Mapped[date] = mapped_column(Date,        nullable=False)
    technician_id:    Mapped[str]  = mapped_column(String(36),  ForeignKey("users.user_id"), nullable=True)
    technician_name:  Mapped[str]  = mapped_column(String(100), nullable=True)

    issue_found:     Mapped[str] = mapped_column(Text, nullable=False)
    severity_found:  Mapped[str] = mapped_column(String(20), nullable=True)
    action_taken:    Mapped[str] = mapped_column(Text, nullable=False)
    # parts_replaced مخزون كـ JSON text بدلاً من JSONB
    parts_replaced:  Mapped[str] = mapped_column(Text, nullable=True)

    labor_cost_usd: Mapped[float] = mapped_column(Float, nullable=True)
    parts_cost_usd: Mapped[float] = mapped_column(Float, nullable=True)
    total_cost_usd: Mapped[float] = mapped_column(Float, nullable=True)

    prediction_was_correct:  Mapped[bool] = mapped_column(Boolean, nullable=True)
    prediction_accuracy_note:Mapped[str]  = mapped_column(Text, nullable=True)

    next_service_date: Mapped[date] = mapped_column(Date, nullable=True)
    next_service_note: Mapped[str]  = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    generator: Mapped["Generator"] = relationship("Generator", back_populates="maintenance_logs")
