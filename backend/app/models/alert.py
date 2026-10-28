"""نموذج التنبيهات — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime
from sqlalchemy import Integer, BigInteger, Boolean, DateTime, ForeignKey, String, Text, SmallInteger
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    alert_id:       Mapped[int]      = mapped_column(Integer, primary_key=True, autoincrement=True)
    generator_id:   Mapped[str]      = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False, index=True)
    prediction_id:  Mapped[int]      = mapped_column(BigInteger, ForeignKey("predictions.prediction_id"), nullable=True)
    timestamp:      Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    severity:    Mapped[str] = mapped_column(String(10),  nullable=False, default="medium")
    title:       Mapped[str] = mapped_column(String(200), nullable=False)
    message_ar:  Mapped[str] = mapped_column(Text,        nullable=False)
    message_en:  Mapped[str] = mapped_column(Text,        nullable=True)

    sent_whatsapp:  Mapped[bool] = mapped_column(Boolean, default=False)
    sent_sms:       Mapped[bool] = mapped_column(Boolean, default=False)
    sent_dashboard: Mapped[bool] = mapped_column(Boolean, default=True)

    acknowledged:          Mapped[bool]     = mapped_column(Boolean, default=False)
    acknowledged_by:       Mapped[str]      = mapped_column(String(36), nullable=True)
    acknowledged_at:       Mapped[datetime] = mapped_column(DateTime, nullable=True)
    response_time_minutes: Mapped[int]      = mapped_column(BigInteger, nullable=True)

    escalated:       Mapped[bool]     = mapped_column(Boolean, default=False)
    escalated_at:    Mapped[datetime] = mapped_column(DateTime, nullable=True)
    escalation_level:Mapped[int]      = mapped_column(SmallInteger, default=0)

    generator: Mapped["Generator"] = relationship("Generator", back_populates="alerts")
