"""نموذج سجل التدقيق"""
import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    log_id:       Mapped[str]      = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    timestamp:    Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    
    user_id:      Mapped[str]      = mapped_column(String(36), nullable=True)
    user_name:    Mapped[str]      = mapped_column(String(100), nullable=True)
    user_role:    Mapped[str]      = mapped_column(String(20),  nullable=True)
    
    action:       Mapped[str]      = mapped_column(String(50),  nullable=False)
    # CREATE / UPDATE / DELETE / LOGIN / LOGOUT / ACKNOWLEDGE / ASSIGN
    resource:     Mapped[str]      = mapped_column(String(50),  nullable=False)
    # generator / user / alert / work_order / spare_part / organization
    resource_id:  Mapped[str]      = mapped_column(String(36),  nullable=True)
    
    description:  Mapped[str]      = mapped_column(Text, nullable=True)
    old_values:   Mapped[str]      = mapped_column(Text, nullable=True)  # JSON
    new_values:   Mapped[str]      = mapped_column(Text, nullable=True)  # JSON
    
    ip_address:   Mapped[str]      = mapped_column(String(45), nullable=True)
    user_agent:   Mapped[str]      = mapped_column(String(500), nullable=True)
