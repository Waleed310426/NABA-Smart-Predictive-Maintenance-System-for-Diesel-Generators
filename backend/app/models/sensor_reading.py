"""نموذج قراءات الحساسات — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime
from sqlalchemy import Integer, BigInteger, Float, Boolean, DateTime, ForeignKey, SmallInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    reading_id:    Mapped[int]      = mapped_column(Integer, primary_key=True, autoincrement=True)
    generator_id:  Mapped[str]      = mapped_column(String(36), ForeignKey("generators.generator_id"), nullable=False, index=True)
    timestamp:     Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    # حرارة
    coolant_temp:  Mapped[float] = mapped_column(Float, nullable=True)
    oil_temp:      Mapped[float] = mapped_column(Float, nullable=True)

    # ضغط واهتزاز
    oil_pressure:  Mapped[float] = mapped_column(Float, nullable=True)
    vibration_x:   Mapped[float] = mapped_column(Float, nullable=True)
    vibration_y:   Mapped[float] = mapped_column(Float, nullable=True)
    vibration_z:   Mapped[float] = mapped_column(Float, nullable=True)
    vibration_rms: Mapped[float] = mapped_column(Float, nullable=True)

    # كهرباء
    current_amp:   Mapped[float] = mapped_column(Float, nullable=True)
    voltage_v:     Mapped[float] = mapped_column(Float, nullable=True)
    frequency_hz:  Mapped[float] = mapped_column(Float, nullable=True)
    power_kw:      Mapped[float] = mapped_column(Float, nullable=True)

    # وقود وعادم
    fuel_level_pct:   Mapped[float] = mapped_column(Float, nullable=True)
    exhaust_quality:  Mapped[float] = mapped_column(Float, nullable=True)

    # تشغيل
    running_hours: Mapped[float] = mapped_column(Float, nullable=True)
    rpm:           Mapped[int]   = mapped_column(BigInteger, nullable=True)

    # جودة البيانات
    data_quality:    Mapped[int]  = mapped_column(SmallInteger, default=100)
    is_offline_sync: Mapped[bool] = mapped_column(Boolean, default=False)

    generator: Mapped["Generator"] = relationship("Generator", back_populates="readings")
