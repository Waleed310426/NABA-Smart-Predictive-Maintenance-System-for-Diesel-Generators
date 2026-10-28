"""نموذج قطع الغيار"""
import uuid
from datetime import datetime
from sqlalchemy import String, Float, Integer, Boolean, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class SparePart(Base):
    __tablename__ = "spare_parts"

    part_id:      Mapped[str]      = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    part_number:  Mapped[str]      = mapped_column(String(50),  unique=True, nullable=False)
    name:         Mapped[str]      = mapped_column(String(200), nullable=False)
    name_en:      Mapped[str]      = mapped_column(String(200), nullable=True)
    category:     Mapped[str]      = mapped_column(String(50),  nullable=False, default="general")
    # فلاتر / زيت / بطاريات / بلاتين / أحزمة / أخرى
    description:  Mapped[str]      = mapped_column(Text, nullable=True)
    quantity:     Mapped[int]      = mapped_column(Integer, default=0)
    min_quantity: Mapped[int]      = mapped_column(Integer, default=2)   # حد أدنى للمخزون
    unit_price:   Mapped[float]    = mapped_column(Float, default=0.0)
    currency:     Mapped[str]      = mapped_column(String(5), default="IQD")
    supplier:     Mapped[str]      = mapped_column(String(200), nullable=True)
    location:     Mapped[str]      = mapped_column(String(100), nullable=True)  # موقع المستودع
    compatible_models: Mapped[str] = mapped_column(Text, nullable=True)         # JSON list
    is_active:    Mapped[bool]     = mapped_column(Boolean, default=True)
    last_restock: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    created_at:   Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at:   Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
