"""نموذج المستخدم — متوافق مع SQLite و PostgreSQL"""
import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    user_id:             Mapped[str]      = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name:                Mapped[str]      = mapped_column(String(100), nullable=False)
    phone:               Mapped[str]      = mapped_column(String(20),  nullable=False)
    email:               Mapped[str]      = mapped_column(String(100), unique=True, nullable=True)
    password_hash:       Mapped[str]      = mapped_column(String(255), nullable=False)
    role:                Mapped[str]      = mapped_column(String(20),  nullable=False, default="technician")
    whatsapp_number:     Mapped[str]      = mapped_column(String(20),  nullable=True)
    subscription_plan:   Mapped[str]      = mapped_column(String(20),  default="basic")
    subscription_expires:Mapped[datetime] = mapped_column(DateTime, nullable=True)
    is_active:           Mapped[bool]     = mapped_column(Boolean, default=True)
    last_login:          Mapped[datetime] = mapped_column(DateTime, nullable=True)
    created_at:          Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
