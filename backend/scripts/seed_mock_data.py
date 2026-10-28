import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import asyncio
from datetime import datetime, timedelta, date
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.user import User
from app.models.work_order import WorkOrder
from app.models.spare_part import SparePart
from app.models.generator import Generator
from app.core.security import hash_password

async def seed():
    async with AsyncSessionLocal() as db:
        # Check and Create Users
        # Laith (فني)
        laith_q = await db.execute(select(User).filter_by(name="ليث"))
        laith = laith_q.scalar_one_or_none()
        if not laith:
            laith = User(
                name="ليث",
                phone="771000001",
                email="laith@example.com",
                password_hash=hash_password("password"),
                role="technician"
            )
            db.add(laith)
            
        # Farouq (مهندس)
        farouq_q = await db.execute(select(User).filter_by(name="فاروق"))
        farouq = farouq_q.scalar_one_or_none()
        if not farouq:
            farouq = User(
                name="فاروق",
                phone="771000002",
                email="farouq@example.com",
                password_hash=hash_password("password"),
                role="engineer"
            )
            db.add(farouq)
            
        await db.commit()
        await db.refresh(laith)
        await db.refresh(farouq)
        
        # Get Generators
        gens_q = await db.execute(select(Generator))
        gens = gens_q.scalars().all()
        if not gens:
            print("No generators found!")
            return
            
        g1 = gens[0]
        g2 = gens[1] if len(gens) > 1 else g1
        g3 = gens[2] if len(gens) > 2 else g1
        
        # Create Spare Parts
        parts_q = await db.execute(select(SparePart))
        parts = parts_q.scalars().all()
        if len(parts) < 3:
            p1 = SparePart(
                part_number="FLT-102", name="فلتر زيت ديزل (Perkins)", category="فلاتر",
                quantity=15, min_quantity=5, unit_price=25.0, currency="USD",
                supplier="مؤسسة الرويشان لقطع الغيار - صنعاء", location="مستودع أ"
            )
            p2 = SparePart(
                part_number="BELT-X1", name="سير مروحة تبريد", category="أحزمة",
                quantity=8, min_quantity=4, unit_price=12.5, currency="USD",
                supplier="شركة التوفيق للمحركات - تعز", location="مستودع ب"
            )
            p3 = SparePart(
                part_number="OIL-CH1", name="زيت محركات ديزل تخليقي (برميل)", category="زيت",
                quantity=3, min_quantity=2, unit_price=150.0, currency="USD",
                supplier="الشركة اليمنية للنفط - عدن", location="مستودع رئيسي"
            )
            db.add_all([p1, p2, p3])
            await db.commit()
            
        # Create 6 Work Orders
        orders_q = await db.execute(select(WorkOrder))
        if len(orders_q.scalars().all()) < 6:
            w1 = WorkOrder(
                title="تغيير فلتر الزيت وتفقد التسريب",
                description="يوجد اشتباه بتسريب زيت خفيف من المولد الرئيسي، الرجاء الفحص والتغيير.",
                generator_id=g1.generator_id, generator_name=g1.name,
                assigned_to_id=laith.user_id, assigned_to_name=laith.name,
                priority="high", status="open", order_type="corrective",
                scheduled_date=date.today(),
                estimated_hours=2.5
            )
            w2 = WorkOrder(
                title="صيانة دورية للمحرك",
                description="الصيانة الوقائية الشهرية المعتادة.",
                generator_id=g2.generator_id, generator_name=g2.name,
                assigned_to_id=laith.user_id, assigned_to_name=laith.name,
                priority="medium", status="in_progress", order_type="preventive",
                scheduled_date=date.today() - timedelta(days=1),
                estimated_hours=4.0
            )
            w3 = WorkOrder(
                title="فحص نظام التبريد والراديتر",
                description="حرارة المولد ترتفع بشكل طفيف أثناء الأحمال العالية.",
                generator_id=g3.generator_id, generator_name=g3.name,
                assigned_to_id=laith.user_id, assigned_to_name=laith.name,
                priority="medium", status="done", order_type="inspection",
                scheduled_date=date.today() - timedelta(days=5),
                completed_date=date.today() - timedelta(days=4),
                estimated_hours=3.0, actual_hours=2.5,
                technician_notes="تم تنظيف الراديتر وتزويد سائل التبريد، الوضع الآن طبيعي.",
                parts_used="سائل تبريد - جالون 1"
            )
            
            w4 = WorkOrder(
                title="تحديث نظام التحكم الآلي",
                description="برمجة لوحة التحكم DSE لضبط استجابة التحميل التلقائي.",
                generator_id=g1.generator_id, generator_name=g1.name,
                assigned_to_id=farouq.user_id, assigned_to_name=farouq.name,
                priority="medium", status="open", order_type="corrective",
                scheduled_date=date.today() + timedelta(days=1),
                estimated_hours=1.5
            )
            w5 = WorkOrder(
                title="إصلاح عطل مفاجئ في مولد الطوارئ",
                description="المولد توقف عن العمل بشكل مفاجئ مع ظهور كود خطأ (Overcrank).",
                generator_id=g2.generator_id, generator_name=g2.name,
                assigned_to_id=farouq.user_id, assigned_to_name=farouq.name,
                priority="critical", status="in_progress", order_type="corrective",
                scheduled_date=date.today(),
                estimated_hours=5.0
            )
            w6 = WorkOrder(
                title="معايرة حساسات الاهتزاز والضغط",
                description="البيانات المرسلة للنظام غير دقيقة، يتطلب تدخل المهندس للمعايرة.",
                generator_id=g3.generator_id, generator_name=g3.name,
                assigned_to_id=farouq.user_id, assigned_to_name=farouq.name,
                priority="high", status="done", order_type="inspection",
                scheduled_date=date.today() - timedelta(days=2),
                completed_date=date.today() - timedelta(days=2),
                estimated_hours=2.0, actual_hours=2.0,
                technician_notes="تمت المعايرة بنجاح واختبار القراءات مع المستشعرات.",
                parts_used="لا يوجد"
            )
            
            db.add_all([w1, w2, w3, w4, w5, w6])
            await db.commit()
            print("Added 6 Work Orders!")
        else:
            print("Work Orders already exist!")

if __name__ == "__main__":
    asyncio.run(seed())
