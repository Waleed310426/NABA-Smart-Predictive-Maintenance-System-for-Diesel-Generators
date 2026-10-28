"""API سجل الصيانة"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.maintenance_log import MaintenanceLog
from app.schemas.alert import MaintenanceLogCreate
from datetime import date
import uuid

router = APIRouter()


@router.get("/{generator_id}")
async def get_maintenance_logs(generator_id: uuid.UUID, limit: int = 20, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(
        select(MaintenanceLog)
        .where(MaintenanceLog.generator_id == generator_id)
        .order_by(desc(MaintenanceLog.visit_date))
        .limit(limit)
    )
    logs = result.scalars().all()
    return [{c.name: getattr(l, c.name) for c in l.__table__.columns} for l in logs]


@router.post("/")
async def create_maintenance_log(data: MaintenanceLogCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    log = MaintenanceLog(
        generator_id=data.generator_id,
        alert_id=data.alert_id,
        visit_date=date.fromisoformat(data.visit_date),
        technician_id=uuid.UUID(current_user["user_id"]),
        technician_name=data.technician_name,
        issue_found=data.issue_found,
        action_taken=data.action_taken,
        parts_replaced=data.parts_replaced,
        labor_cost_usd=data.labor_cost_usd,
        parts_cost_usd=data.parts_cost_usd,
        total_cost_usd=data.total_cost_usd,
        prediction_was_correct=data.prediction_was_correct,
        prediction_accuracy_note=data.prediction_accuracy_note,
        next_service_date=date.fromisoformat(data.next_service_date) if data.next_service_date else None,
        next_service_note=data.next_service_note,
    )
    db.add(log)
    await db.commit()
    return {"message": "تم حفظ سجل الصيانة", "log_id": log.log_id}
