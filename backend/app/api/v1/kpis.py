"""API مؤشرات الأداء KPIs: MTBF, MTTR, Availability"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.generator import Generator
from app.models.alert import Alert
from app.models.maintenance_log import MaintenanceLog
from app.models.work_order import WorkOrder
from app.models.sensor_reading import SensorReading

router = APIRouter()


@router.get("/summary")
async def get_kpi_summary(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """ملخص KPIs كامل للنظام"""
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)
    ninety_days_ago = now - timedelta(days=90)

    # عدد المولدات
    gen_result = await db.execute(select(func.count()).where(Generator.is_active == True))
    total_generators = gen_result.scalar() or 0

    # تنبيهات الـ 30 يوم
    alerts_result = await db.execute(
        select(Alert).where(Alert.timestamp >= thirty_days_ago)
    )
    alerts_30d = alerts_result.scalars().all()
    total_alerts = len(alerts_30d)
    acknowledged = [a for a in alerts_30d if a.acknowledged]
    
    # متوسط وقت الاستجابة والإصلاح (MTTR) بالدقائق من التنبيهات وأوامر العمل المكتملة
    alert_times = [a.response_time_minutes for a in acknowledged if a.response_time_minutes]

    # أوامر العمل المكتملة
    wo_result = await db.execute(
        select(WorkOrder).where(WorkOrder.status == "done", WorkOrder.updated_at >= thirty_days_ago)
    )
    completed_orders = wo_result.scalars().all()
    wo_repair_minutes = []
    for o in completed_orders:
        if o.actual_hours and o.actual_hours > 0:
            wo_repair_minutes.append(o.actual_hours * 60.0)
        elif o.created_at and o.updated_at:
            diff_min = max(15.0, (o.updated_at - o.created_at).total_seconds() / 60.0)
            wo_repair_minutes.append(diff_min)

    all_repair_times = alert_times + wo_repair_minutes
    avg_response_time = sum(all_repair_times) / len(all_repair_times) if all_repair_times else 0

    # حساب التكلفة الإجمالية
    total_cost = sum((o.labor_cost or 0) + (o.parts_cost or 0) for o in completed_orders)
    avg_cost = total_cost / len(completed_orders) if completed_orders else 0

    # حساب availability (تقريباً بناءً على ساعات التشغيل الفعلية من القراءات)
    readings_result = await db.execute(
        select(func.count()).select_from(SensorReading).where(SensorReading.timestamp >= thirty_days_ago)
    )
    readings_count = readings_result.scalar() or 0
    estimated_uptime_pct = min(98.5, 85 + (readings_count / max(1, total_generators) / 100))

    # MTBF تقديري: يشمل الأعطال الحرجة وأوامر العمل التصحيحية المكتملة
    critical_result = await db.execute(
        select(func.count()).select_from(Alert).where(
            Alert.severity == "critical",
            Alert.timestamp >= ninety_days_ago
        )
    )
    critical_count = critical_result.scalar() or 0
    corrective_done = sum(1 for o in completed_orders if o.order_type == "corrective")
    failure_events = max(1, critical_count + corrective_done)
    mtbf_hours = (90 * 24) / failure_events

    return {
        "period_days": 30,
        "total_generators": total_generators,
        "total_alerts": total_alerts,
        "acknowledged_alerts": len(acknowledged),
        "acknowledgment_rate": round(len(acknowledged) / max(1, total_alerts) * 100, 1),
        "avg_response_time_minutes": round(avg_response_time, 1),
        "mtbf_hours": round(mtbf_hours, 1),
        "mttr_minutes": round(avg_response_time, 1),
        "availability_pct": round(estimated_uptime_pct, 2),
        "completed_work_orders": len(completed_orders),
        "total_maintenance_cost": round(total_cost, 2),
        "avg_maintenance_cost": round(avg_cost, 2),
        "critical_alerts_90d": critical_count,
    }


@router.get("/alerts-trend")
async def get_alerts_trend(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """تنبيهات آخر 30 يوم مقسمة يومياً"""
    now = datetime.utcnow()
    days = []
    for i in range(29, -1, -1):
        day_start = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        
        result = await db.execute(
            select(func.count()).select_from(Alert).where(
                Alert.timestamp >= day_start,
                Alert.timestamp < day_end
            )
        )
        cnt = result.scalar() or 0
        days.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "count": cnt,
        })
    return days


@router.get("/cost-trend")
async def get_cost_trend(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """تكاليف الصيانة آخر 6 أشهر"""
    now = datetime.utcnow()
    months = []
    for i in range(5, -1, -1):
        month_start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i > 0:
            month_end = (now - timedelta(days=30 * (i - 1))).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        else:
            month_end = now
        
        wo_result = await db.execute(
            select(WorkOrder).where(
                WorkOrder.status == "done",
                WorkOrder.updated_at >= month_start,
                WorkOrder.updated_at < month_end
            )
        )
        orders = wo_result.scalars().all()
        total = sum((o.labor_cost or 0) + (o.parts_cost or 0) for o in orders)
        
        months.append({
            "month": month_start.strftime("%Y-%m"),
            "label": month_start.strftime("%b %Y"),
            "cost": round(total, 2),
            "orders_count": len(orders),
        })
    return months


@router.get("/generator-performance")
async def get_generator_performance(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """أداء كل مولد بالمقارنة"""
    gen_result = await db.execute(select(Generator).where(Generator.is_active == True))
    generators = gen_result.scalars().all()
    
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)
    
    performance = []
    for gen in generators:
        # تنبيهات المولد
        a_result = await db.execute(
            select(func.count()).select_from(Alert).where(
                Alert.generator_id == gen.generator_id,
                Alert.timestamp >= thirty_days_ago
            )
        )
        alert_count = a_result.scalar() or 0
        
        # أوامر عمل المولد
        wo_result = await db.execute(
            select(func.count()).select_from(WorkOrder).where(
                WorkOrder.generator_id == gen.generator_id,
                WorkOrder.status == "done",
                WorkOrder.updated_at >= thirty_days_ago
            )
        )
        wo_count = wo_result.scalar() or 0
        
        performance.append({
            "generator_id": str(gen.generator_id),
            "name": gen.name,
            "location": gen.location,
            "capacity_kva": gen.capacity_kva,
            "alerts_30d": alert_count,
            "completed_orders_30d": wo_count,
            "availability_pct": max(70, 99 - alert_count * 2),  # تقديري
        })
    
    return performance
