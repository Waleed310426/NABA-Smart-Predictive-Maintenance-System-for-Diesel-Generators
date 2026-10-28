"""API التنبيهات"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.alert import Alert
from datetime import datetime
import uuid

router = APIRouter()


@router.get("/")
async def get_alerts(limit: int = 50, severity: str = None, acknowledged: bool = None,
                     db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    query = select(Alert).order_by(desc(Alert.timestamp)).limit(limit)
    if severity:
        query = query.where(Alert.severity == severity)
    if acknowledged is not None:
        query = query.where(Alert.acknowledged == acknowledged)
    result = await db.execute(query)
    alerts = result.scalars().all()
    return [{c.name: getattr(a, c.name) for c in a.__table__.columns} for a in alerts]


@router.get("/active")
async def get_active_alerts(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(
        select(Alert).where(Alert.acknowledged == False).order_by(desc(Alert.timestamp)).limit(20)
    )
    alerts = result.scalars().all()
    return [{c.name: getattr(a, c.name) for c in a.__table__.columns} for a in alerts]


@router.put("/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Alert).where(Alert.alert_id == alert_id))
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="التنبيه غير موجود")
    
    ack_time = datetime.utcnow()
    alert.acknowledged = True
    alert.acknowledged_by = uuid.UUID(current_user["user_id"])
    alert.acknowledged_at = ack_time
    if alert.timestamp:
        diff = (ack_time - alert.timestamp).total_seconds() / 60
        alert.response_time_minutes = int(diff)
    await db.commit()
    return {"message": "تم تاكيد استلام التنبيه", "response_time_minutes": alert.response_time_minutes}
