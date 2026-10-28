"""نموذج المؤسسات والمواقع"""
import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Text, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class Organization(Base):
    __tablename__ = "organizations"

    org_id:           Mapped[str]  = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name:             Mapped[str]  = mapped_column(String(200), nullable=False)
    org_type:         Mapped[str]  = mapped_column(String(50),  nullable=False, default="commercial")
    # حكومي / صحي / مالي / صناعي / تجاري / تعليمي
    location:         Mapped[str]  = mapped_column(String(300), nullable=True)
    address:          Mapped[str]  = mapped_column(Text, nullable=True)
    latitude:         Mapped[float]= mapped_column(nullable=True)
    longitude:        Mapped[float]= mapped_column(nullable=True)
    contact_name:     Mapped[str]  = mapped_column(String(100), nullable=True)
    contact_phone:    Mapped[str]  = mapped_column(String(20),  nullable=True)
    contact_email:    Mapped[str]  = mapped_column(String(100), nullable=True)
    whatsapp:         Mapped[str]  = mapped_column(String(20),  nullable=True)
    generators_count: Mapped[int]  = mapped_column(Integer, default=0)
    subscription_plan:Mapped[str]  = mapped_column(String(20),  default="basic")
    notes:            Mapped[str]  = mapped_column(Text, nullable=True)
    is_active:        Mapped[bool] = mapped_column(Boolean, default=True)
    created_at:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at:       Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
