"""نموذج تنبؤات الذكاء الاصطناعي — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime
from sqlalchemy import Integer, Float, Boolean, DateTime, ForeignKey, String, SmallInteger, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Prediction(Base):
    __tablename__ = "predictions"

    prediction_id:   Mapped[int]      = mapped_column(Integer, primary_key=True, autoincrement=True)
    generator_id:    Mapped[str]      = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False, index=True)
    timestamp:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    risk_class:       Mapped[int]   = mapped_column(SmallInteger, nullable=False)
    risk_probability: Mapped[float] = mapped_column(Float, nullable=False)

    predicted_cause:    Mapped[str] = mapped_column(String(500), nullable=True)
    recommended_action: Mapped[str] = mapped_column(String(500), nullable=True)

    # تخزين JSON كـ Text بدلاً من JSONB (SQLite compatible)
    feature_snapshot: Mapped[str]  = mapped_column(Text, nullable=True)
    model_version:    Mapped[str]  = mapped_column(String(20), nullable=False, default="rule_v1")
    model_type:       Mapped[str]  = mapped_column(String(20), nullable=True,  default="rule_based")
    confidence:       Mapped[float]= mapped_column(Float, nullable=True)

    was_correct: Mapped[bool] = mapped_column(Boolean, nullable=True)

    generator: Mapped["Generator"] = relationship("Generator", back_populates="predictions")
