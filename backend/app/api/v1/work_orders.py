"""API أوامر العمل"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.work_order import WorkOrder
from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime

router = APIRouter()


class WorkOrderCreate(BaseModel):
    title: str
    description: Optional[str] = None
    generator_id: str
    generator_name: Optional[str] = None
    alert_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    assigned_to_name: Optional[str] = None
    priority: str = "medium"
    order_type: str = "corrective"
    scheduled_date: Optional[str] = None
    due_date: Optional[str] = None
    estimated_hours: Optional[float] = None


class WorkOrderUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assigned_to_id: Optional[str] = None
    assigned_to_name: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    order_type: Optional[str] = None
    scheduled_date: Optional[str] = None
    due_date: Optional[str] = None
    completed_date: Optional[str] = None
    technician_notes: Optional[str] = None
    parts_used: Optional[str] = None
    labor_cost: Optional[float] = None
    parts_cost: Optional[float] = None
    actual_hours: Optional[float] = None


def _wo_dict(w: WorkOrder) -> dict:
    return {
        "order_id": w.order_id,
        "title": w.title,
        "description": w.description,
        "generator_id": w.generator_id,
        "generator_name": w.generator_name,
        "alert_id": w.alert_id,
        "assigned_to_id": w.assigned_to_id,
        "assigned_to_name": w.assigned_to_name,
        "created_by_id": w.created_by_id,
        "created_by_name": w.created_by_name,
        "priority": w.priority,
        "status": w.status,
        "order_type": w.order_type,
        "scheduled_date": w.scheduled_date.isoformat() if w.scheduled_date else None,
        "due_date": w.due_date.isoformat() if w.due_date else None,
        "completed_date": w.completed_date.isoformat() if w.completed_date else None,
        "technician_notes": w.technician_notes,
        "parts_used": w.parts_used,
        "labor_cost": w.labor_cost,
        "parts_cost": w.parts_cost,
        "estimated_hours": w.estimated_hours,
        "actual_hours": w.actual_hours,
        "created_at": w.created_at.isoformat() if w.created_at else None,
        "updated_at": w.updated_at.isoformat() if w.updated_at else None,
    }


@router.get("/")
async def list_work_orders(
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    generator_id: Optional[str] = Query(None),
    assigned_to_id: Optional[str] = Query(None),
    limit: int = Query(100),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """قائمة أوامر العمل مع فلترة"""
    q = select(WorkOrder).order_by(desc(WorkOrder.created_at)).limit(limit)
    if status:
        q = q.where(WorkOrder.status == status)
    if priority:
        q = q.where(WorkOrder.priority == priority)
    if generator_id:
        q = q.where(WorkOrder.generator_id == generator_id)
    if assigned_to_id:
        q = q.where(WorkOrder.assigned_to_id == assigned_to_id)
    result = await db.execute(q)
    return [_wo_dict(w) for w in result.scalars().all()]


@router.post("/")
async def create_work_order(
    data: WorkOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """إنشاء أمر عمل جديد"""
    wo = WorkOrder(
        title=data.title,
        description=data.description,
        generator_id=data.generator_id,
        generator_name=data.generator_name,
        alert_id=data.alert_id,
        assigned_to_id=data.assigned_to_id,
        assigned_to_name=data.assigned_to_name,
        created_by_id=current_user.get("user_id"),
        created_by_name=current_user.get("name"),
        priority=data.priority,
        order_type=data.order_type,
        scheduled_date=date.fromisoformat(data.scheduled_date) if data.scheduled_date else None,
        due_date=date.fromisoformat(data.due_date) if data.due_date else None,
        estimated_hours=data.estimated_hours,
    )
    db.add(wo)
    await db.commit()
    await db.refresh(wo)
    return {"message": "تم إنشاء أمر العمل", "work_order": _wo_dict(wo)}


@router.get("/stats")
async def work_order_stats(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """إحصائيات أوامر العمل"""
    result = await db.execute(select(WorkOrder))
    all_wo = result.scalars().all()
    return {
        "total": len(all_wo),
        "open": sum(1 for w in all_wo if w.status == "open"),
        "in_progress": sum(1 for w in all_wo if w.status == "in_progress"),
        "done": sum(1 for w in all_wo if w.status == "done"),
        "cancelled": sum(1 for w in all_wo if w.status == "cancelled"),
        "critical": sum(1 for w in all_wo if w.priority == "critical"),
        "overdue": sum(1 for w in all_wo if w.due_date and w.due_date < date.today() and w.status not in ("done", "cancelled")),
    }


@router.get("/{order_id}")
async def get_work_order(
    order_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = await db.execute(select(WorkOrder).where(WorkOrder.order_id == order_id))
    wo = result.scalar_one_or_none()
    if not wo:
        raise HTTPException(status_code=404, detail="أمر العمل غير موجود")
    return _wo_dict(wo)


@router.put("/{order_id}")
async def update_work_order(
    order_id: str,
    data: WorkOrderUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """تحديث أمر عمل"""
    result = await db.execute(select(WorkOrder).where(WorkOrder.order_id == order_id))
    wo = result.scalar_one_or_none()
    if not wo:
        raise HTTPException(status_code=404, detail="أمر العمل غير موجود")

    if data.title is not None:         wo.title = data.title
    if data.description is not None:   wo.description = data.description
    if data.assigned_to_id is not None:wo.assigned_to_id = data.assigned_to_id
    if data.assigned_to_name is not None:wo.assigned_to_name = data.assigned_to_name
    if data.priority is not None:      wo.priority = data.priority
    if data.status is not None:        wo.status = data.status
    if data.order_type is not None:    wo.order_type = data.order_type
    if data.technician_notes is not None: wo.technician_notes = data.technician_notes
    if data.parts_used is not None:    wo.parts_used = data.parts_used
    if data.labor_cost is not None:    wo.labor_cost = data.labor_cost
    if data.parts_cost is not None:    wo.parts_cost = data.parts_cost
    if data.actual_hours is not None:  wo.actual_hours = data.actual_hours
    if data.scheduled_date:            wo.scheduled_date = date.fromisoformat(data.scheduled_date)
    if data.due_date:                  wo.due_date = date.fromisoformat(data.due_date)
    if data.completed_date:            wo.completed_date = date.fromisoformat(data.completed_date)
    if data.status == "done" and not wo.completed_date:
        wo.completed_date = date.today()
    wo.updated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(wo)
    return {"message": "تم التحديث", "work_order": _wo_dict(wo)}


@router.delete("/{order_id}")
async def delete_work_order(
    order_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """حذف أمر عمل"""
    result = await db.execute(select(WorkOrder).where(WorkOrder.order_id == order_id))
    wo = result.scalar_one_or_none()
    if not wo:
        raise HTTPException(status_code=404, detail="أمر العمل غير موجود")
    await db.delete(wo)
    await db.commit()
    return {"message": "تم حذف أمر العمل"}