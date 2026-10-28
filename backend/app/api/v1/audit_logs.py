"""API سجل التدقيق"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.audit_log import AuditLog
from app.schemas.audit_log import AuditLogCreate, AuditLogResponse
from typing import List

router = APIRouter()


@router.get("/", response_model=List[AuditLogResponse])
async def get_audit_logs(limit: int = 100, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    # السماح للمدير فقط برؤية السجلات
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="غير مصرح لك برؤية سجلات التدقيق")
        
    result = await db.execute(select(AuditLog).order_by(desc(AuditLog.timestamp)).limit(limit))
    return result.scalars().all()


@router.post("/", response_model=AuditLogResponse)
async def create_audit_log(data: AuditLogCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    log = AuditLog(**data.model_dump())
    
    # ملء بيانات المستخدم تلقائياً إذا لم تكن موجودة
    if not log.user_id and current_user:
        log.user_id = current_user.get("user_id")
        log.user_name = current_user.get("name")
        log.user_role = current_user.get("role")
        
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log
