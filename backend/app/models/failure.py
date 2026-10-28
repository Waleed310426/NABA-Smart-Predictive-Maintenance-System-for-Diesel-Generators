"""نموذج سجل الأعطال"""
import uuid
from datetime import datetime
from sqlalchemy import String, Float, DateTime, Text, Boolean, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class Failure(Base):
    __tablename__ = "failures"

    failure_id:       Mapped[str]      = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    generator_id:     Mapped[str]      = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False, index=True)
    generator_name:   Mapped[str]      = mapped_column(String(100), nullable=True)
    
    failure_time:     Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    resolved_time:    Mapped[datetime] = mapped_column(DateTime, nullable=True)
    downtime_hours:   Mapped[float]    = mapped_column(Float, nullable=True)   # ساعات التوقف
    
    failure_type:     Mapped[str]      = mapped_column(String(50),  nullable=False, default="mechanical")
    # mechanical / electrical / fuel / cooling / unknown
    component:        Mapped[str]      = mapped_column(String(100), nullable=True)  # الجزء المعطوب
    description:      Mapped[str]      = mapped_column(Text, nullable=True)
    root_cause:       Mapped[str]      = mapped_column(Text, nullable=True)
    
    ai_predicted:     Mapped[bool]     = mapped_column(Boolean, default=False)  # هل تنبأ الذكاء الاصطناعي؟
    ai_prediction_id: Mapped[str]      = mapped_column(String(36), nullable=True)
    prediction_accuracy: Mapped[float] = mapped_column(Float, nullable=True)   # دقة التنبؤ 0-100
    
    repair_cost:      Mapped[float]    = mapped_column(Float, default=0.0)
    parts_replaced:   Mapped[str]      = mapped_column(Text, nullable=True)     # JSON
    repaired_by:      Mapped[str]      = mapped_column(String(100), nullable=True)
    work_order_id:    Mapped[str]      = mapped_column(String(36), nullable=True)
    
    severity:         Mapped[str]      = mapped_column(String(20), default="major")
    # minor / major / critical / catastrophic
    is_resolved:      Mapped[bool]     = mapped_column(Boolean, default=False)
    notes:            Mapped[str]      = mapped_column(Text, nullable=True)
    created_at:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
