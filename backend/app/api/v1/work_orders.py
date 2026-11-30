"""API أوامر العمل"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.work_order import WorkOrder
from app.models.generator import Generator
from app.models.spare_part import SparePart
from app.models.alert import Alert
from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
import secrets

router = APIRouter()


class WorkOrderCreate(BaseModel):
    title: str
    description: Optional[str] = None
    generator_id: Optional[str] = None
    generator_name: Optional[str] = None
    alert_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    assigned_to_name: Optional[str] = None
    priority: str = "medium"
    order_type: str = "corrective"
    scheduled_date: Optional[str] = None
    due_date: Optional[str] = None
    estimated_hours: Optional[float] = None
    spare_part_code: Optional[str] = None
    spare_part_name: Optional[str] = None
    deduct_quantity: int = 1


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
    spare_part_code: Optional[str] = None
    deduct_quantity: int = 1


async def _deduct_spare_part(
    db: AsyncSession,
    spare_part_code: str,
    spare_part_name: Optional[str] = None,
    deduct_quantity: int = 1,
) -> tuple[dict, str, float]:
    """خصم قطعة غيار من المخزون وإرجاع تفاصيل الخصم (مشترك للإنشاء والإغلاق)"""
    sp_res = await db.execute(
        select(SparePart).where(SparePart.part_number == spare_part_code, SparePart.is_active == True)
    )
    part = sp_res.scalar_one_or_none()
    if not part:
        cat_info = DEFAULT_PARTS_CATALOG.get(
            spare_part_code,
            (spare_part_name or spare_part_code, spare_part_code, "عام", 200.0),
        )
        part = SparePart(
            part_number=spare_part_code,
            name=cat_info[0],
            name_en=cat_info[1],
            category=cat_info[2],
            quantity=10,
            min_quantity=2,
            unit_price=cat_info[3],
            currency="SAR",
            location="المستودع الرئيسي",
        )
        db.add(part)
        await db.flush()

    prev_qty = part.quantity or 0
    deduct = max(1, min(deduct_quantity, prev_qty)) if prev_qty > 0 else 0
    part.quantity = max(0, prev_qty - deduct)
    parts_used_text = f"{part.name} ({part.part_number}) × {deduct}"
    parts_cost = round((part.unit_price or 0.0) * deduct, 2)
    deducted_info = {
        "part_id": str(part.part_id),
        "part_number": part.part_number,
        "name": part.name,
        "deducted_qty": deduct,
        "previous_quantity": prev_qty,
        "remaining_quantity": part.quantity,
        "low_stock": part.quantity <= (part.min_quantity or 2),
        "out_of_stock": part.quantity <= 0,
    }
    return deducted_info, parts_used_text, parts_cost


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


DEFAULT_PARTS_CATALOG = {
    "SP-001": ("ترموستات وسير تبريد المولد", "Thermostat & Cooling Belt", "تبريد", 180.0),
    "SP-002": ("فلتر زيت رئيسي ومضخة ضغط", "Oil Filter & Pressure Pump", "زيوت وفلاتر", 240.0),
    "SP-003": ("حزمة صيانة شاملة (فلاتر + زيوت + تبريد)", "Full Preventive Maintenance Kit", "صيانة شاملة", 650.0),
    "SP-004": ("طقم كراسي محرك (Engine Mounts)", "Engine Vibration Mount Kit", "ميكانيك", 320.0),
    "SP-005": ("فلتر وقود ديزل وفحّاص خطوط", "Diesel Fuel Filter Kit", "وقود", 140.0),
}


@router.post("/")
async def create_work_order(
    data: WorkOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """إنشاء أمر عمل جديد مع خصم تلقائي لقطعة الغيار من المخزون عند التحديد"""
    # ضمان وجود معرف مولد صالح
    gen_id = data.generator_id
    gen_name = data.generator_name
    if not gen_id:
        g_res = await db.execute(select(Generator).where(Generator.is_active == True).limit(1))
        gen = g_res.scalar_one_or_none()
        if not gen:
            gen = Generator(
                name="مولد A1 — الرئيسي (Perkins)",
                location="الموقع الرئيسي",
                capacity_kva=500.0,
                model="Perkins 2206C-E13",
                device_token=secrets.token_hex(16),
                is_active=True,
            )
            db.add(gen)
            await db.flush()
        gen_id = str(gen.generator_id)
        gen_name = gen_name or gen.name

    deducted_part = None
    parts_used_text = None
    parts_cost = 0.0

    # خصم تلقائي من مخزون قطع الغيار
    if data.spare_part_code:
        deducted_part, parts_used_text, parts_cost = await _deduct_spare_part(
            db, data.spare_part_code, data.spare_part_name, data.deduct_quantity
        )

    wo = WorkOrder(
        title=data.title,
        description=data.description,
        generator_id=gen_id,
        generator_name=gen_name,
        alert_id=data.alert_id,
        assigned_to_id=data.assigned_to_id,
        assigned_to_name=data.assigned_to_name,
        created_by_id=current_user.get("user_id"),
        created_by_name=current_user.get("name"),
        priority=data.priority,
        order_type=data.order_type,
        parts_used=parts_used_text,
        parts_cost=parts_cost,
        scheduled_date=date.fromisoformat(data.scheduled_date) if data.scheduled_date else None,
        due_date=date.fromisoformat(data.due_date) if data.due_date else None,
        estimated_hours=data.estimated_hours,
    )
    db.add(wo)
    await db.commit()
    await db.refresh(wo)
    return {
        "message": "تم إنشاء أمر العمل بنجاح",
        "work_order": _wo_dict(wo),
        "deducted_part": deducted_part,
    }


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
    deducted_part = None
    # خصم المخزون تلقائياً عند إغلاق أمر العمل بقطعة محددة (مع منع الخصم المزدوج)
    if data.spare_part_code and (not wo.parts_used or data.spare_part_code not in wo.parts_used):
        deducted_part, used_text, cost_val = await _deduct_spare_part(
            db, data.spare_part_code, None, data.deduct_quantity
        )
        wo.parts_used = f"{wo.parts_used} | {used_text}" if wo.parts_used else used_text
        wo.parts_cost = round((wo.parts_cost or 0.0) + cost_val, 2)

    if data.status == "done":
        if not wo.completed_date:
            wo.completed_date = date.today()
        if not wo.actual_hours:
            elapsed_h = ((datetime.utcnow() - wo.created_at).total_seconds() / 3600.0) if wo.created_at else 1.0
            wo.actual_hours = round(max(0.25, elapsed_h), 2)
        # تحديث التنبيه المرتبط إن وُجد لتحديث MTTR
        if wo.alert_id and str(wo.alert_id).isdigit():
            a_res = await db.execute(select(Alert).where(Alert.alert_id == int(wo.alert_id)))
            alert = a_res.scalar_one_or_none()
            if alert and not alert.acknowledged:
                alert.acknowledged = True
                alert.acknowledged_at = datetime.utcnow()
                if alert.timestamp:
                    alert.response_time_minutes = max(1, int((alert.acknowledged_at - alert.timestamp).total_seconds() / 60))

    wo.updated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(wo)
    return {"message": "تم التحديث", "work_order": _wo_dict(wo), "deducted_part": deducted_part}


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