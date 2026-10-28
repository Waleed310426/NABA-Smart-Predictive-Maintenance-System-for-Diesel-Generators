"""سكريبت لإضافة بيانات تجريبية شاملة للنظام"""
import asyncio
import sys
import os
import random
from datetime import datetime, timedelta

# إصلاح encoding لـ Windows
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')


sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select

DATABASE_URL = "sqlite+aiosqlite:///./ppmis_dev.db"
engine = create_async_engine(DATABASE_URL, connect_args={"check_same_thread": False})
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def main():
    # استيراد النماذج لتسجيلها
    from app.core.database import Base
    from app.models.user import User
    from app.models.generator import Generator
    from app.models.sensor_reading import SensorReading
    from app.models.prediction import Prediction
    from app.models.alert import Alert
    from app.models.maintenance_log import MaintenanceLog
    from app.models.work_order import WorkOrder
    from app.models.spare_part import SparePart
    from app.models.organization import Organization
    from app.models.failure import Failure
    from app.models.audit_log import AuditLog

    # إنشاء الجداول الجديدة
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ الجداول الجديدة جاهزة")

    async with AsyncSessionLocal() as db:
        # ── 1. المؤسسات ──────────────────────────────────────────
        existing_orgs = await db.execute(select(Organization).limit(1))
        if not existing_orgs.scalar_one_or_none():
            orgs = [
                Organization(name="شركة المياه الوطنية",   org_type="حكومي",   location="المركز الرئيسي",    contact_name="أحمد صالح",  contact_phone="0770111222", generators_count=12),
                Organization(name="مستشفى الأمل التخصصي", org_type="صحي",     location="فرع الشمال",        contact_name="د. خالد محمد",contact_phone="0770222333", generators_count=3),
                Organization(name="بنك التنمية العراقي",   org_type="مالي",    location="الفرع الرئيسي",     contact_name="محمد علي",    contact_phone="0770333444", generators_count=5),
                Organization(name="مصنع البلاستيك الحديث", org_type="صناعي",   location="المنطقة الصناعية",  contact_name="عمر سعيد",    contact_phone="0770444555", generators_count=2),
                Organization(name="جامعة بغداد",           org_type="تعليمي",  location="الجادرية",          contact_name="أ.د. سمير",   contact_phone="0770555666", generators_count=8),
            ]
            for o in orgs:
                db.add(o)
            await db.commit()
            print(f"✅ أضفت {len(orgs)} مؤسسة")

        # ── 2. قطع الغيار ──────────────────────────────────────
        existing_parts = await db.execute(select(SparePart).limit(1))
        if not existing_parts.scalar_one_or_none():
            parts = [
                SparePart(part_number="PK-F-001", name="فلتر الزيت بيركنز",     category="فلاتر",   quantity=12, min_quantity=4, unit_price=45000,  supplier="مكينة العراق"),
                SparePart(part_number="PK-F-002", name="فلتر الهواء",           category="فلاتر",   quantity=8,  min_quantity=3, unit_price=32000,  supplier="مكينة العراق"),
                SparePart(part_number="PK-F-003", name="فلتر الوقود",           category="فلاتر",   quantity=10, min_quantity=4, unit_price=28000,  supplier="مكينة العراق"),
                SparePart(part_number="PK-F-004", name="فلتر المياه",           category="فلاتر",   quantity=2,  min_quantity=3, unit_price=35000,  supplier="مكينة العراق"),  # أقل من الحد
                SparePart(part_number="PK-O-001", name="زيت محرك 15W40 (20L)",  category="زيوت",    quantity=25, min_quantity=6, unit_price=95000,  supplier="شل العراق"),
                SparePart(part_number="PK-O-002", name="زيت ناقل حركة",         category="زيوت",    quantity=4,  min_quantity=5, unit_price=75000,  supplier="شل العراق"),   # أقل من الحد
                SparePart(part_number="PK-B-001", name="بطارية 12V 150Ah",      category="بطاريات", quantity=3,  min_quantity=2, unit_price=180000, supplier="باور العراق"),
                SparePart(part_number="PK-B-002", name="بطارية 24V 200Ah",      category="بطاريات", quantity=1,  min_quantity=2, unit_price=250000, supplier="باور العراق"),   # أقل من الحد
                SparePart(part_number="PK-C-001", name="سير توزيع",             category="أحزمة",   quantity=5,  min_quantity=2, unit_price=55000,  supplier="أوتو العراق"),
                SparePart(part_number="PK-C-002", name="سير مروحة",             category="أحزمة",   quantity=7,  min_quantity=3, unit_price=40000,  supplier="أوتو العراق"),
                SparePart(part_number="PK-P-001", name="بلاتين إشعال",          category="إشعال",   quantity=20, min_quantity=6, unit_price=15000,  supplier="أوتو العراق"),
                SparePart(part_number="PK-P-002", name="ريلي تشغيل",            category="كهرباء",  quantity=4,  min_quantity=2, unit_price=85000,  supplier="كهرباء العراق"),
                SparePart(part_number="PK-G-001", name="واشر ديكتيل",           category="مواد عازلة", quantity=15, min_quantity=5, unit_price=8000, supplier="أوتو العراق"),
                SparePart(part_number="PK-G-002", name="خرطوم مياه علوي",       category="خراطيم",  quantity=3,  min_quantity=2, unit_price=45000,  supplier="أوتو العراق"),
            ]
            for p in parts:
                db.add(p)
            await db.commit()
            print(f"✅ أضفت {len(parts)} قطعة غيار")

        # ── 3. قراءات الحساسات (30 يوم) ──────────────────────────
        gen_result = await db.execute(select(Generator).where(Generator.is_active == True))
        generators = gen_result.scalars().all()
        
        existing_readings = await db.execute(select(SensorReading).limit(1))
        if not existing_readings.scalar_one_or_none():
            print("🔄 إضافة قراءات حساسات...")
            now = datetime.utcnow()
            reading_count = 0
            
            for gen in generators:
                # قراءة كل 30 دقيقة لـ 30 يوم = 1440 قراءة لكل مولد
                base_hours = gen.avg_daily_hours * 365
                for i in range(1440):
                    ts = now - timedelta(minutes=30 * (1440 - i))
                    # تذبذب طبيعي مع بعض الأحداث
                    day_factor = 1 + 0.1 * abs(((i // 48) % 7) - 3)  # تأثير أيام الأسبوع
                    
                    # زيادة تدريجية في الحرارة لمولد واحد (للمحاكاة)
                    temp_trend = 80 + (2 if gen.name.startswith("مولد C") and i > 1200 else 0)
                    
                    reading = SensorReading(
                        generator_id=gen.generator_id,
                        timestamp=ts,
                        coolant_temp=round(random.gauss(temp_trend, 3), 1),
                        oil_temp=round(random.gauss(75, 4), 1),
                        oil_pressure=round(random.gauss(4.0, 0.3), 2),
                        vibration_rms=round(random.gauss(1.2, 0.3), 2),
                        vibration_x=round(random.gauss(0.8, 0.2), 2),
                        vibration_y=round(random.gauss(0.9, 0.2), 2),
                        vibration_z=round(random.gauss(0.7, 0.2), 2),
                        current_amp=round(random.gauss(280, 40) * day_factor, 1),
                        voltage_v=round(random.gauss(230, 3), 1),
                        frequency_hz=round(random.gauss(50.0, 0.1), 2),
                        power_kw=round(random.gauss(75, 10) * day_factor, 1),
                        fuel_level_pct=max(10, min(100, 75 - (i * 0.02))),  # استهلاك تدريجي
                        exhaust_quality=round(random.gauss(85, 5), 1),
                        running_hours=round(base_hours + i * 0.5, 1),
                        rpm=random.randint(1490, 1510),
                        data_quality=100,
                    )
                    db.add(reading)
                    reading_count += 1
                
                if reading_count % 1000 == 0:
                    await db.commit()
                    print(f"  💾 حفظ {reading_count} قراءة...")
            
            await db.commit()
            print(f"✅ أضفت {reading_count} قراءة حساسات")

        # ── 4. تنبيهات تجريبية ────────────────────────────────
        existing_alerts = await db.execute(select(Alert).limit(1))
        if not existing_alerts.scalar_one_or_none():
            now = datetime.utcnow()
            alerts = []
            severities = [("critical", "إنذار حرارة عالية جداً", "تجاوزت حرارة المبرد 110°C"),
                          ("high", "انخفاض ضغط الزيت", "ضغط الزيت انخفض إلى 1.8 bar"),
                          ("medium", "تحذير مستوى الوقود", "مستوى الوقود 25%"),
                          ("low", "تذكير صيانة دورية", "اقتربت ساعات تغيير الزيت"),
                          ("high", "اهتزاز غير طبيعي", "مستوى الاهتزاز تجاوز 3.5 RMS")]
            
            for i, gen in enumerate(generators):
                for j, (sev, title, msg) in enumerate(severities):
                    ts = now - timedelta(hours=random.randint(1, 72))
                    ack = random.random() > 0.4
                    alert = Alert(
                        generator_id=gen.generator_id,
                        severity=sev,
                        title=title,
                        message_ar=f"{msg} - {gen.name}",
                        timestamp=ts,
                        acknowledged=ack,
                        acknowledged_at=ts + timedelta(minutes=random.randint(10, 120)) if ack else None,
                        response_time_minutes=random.randint(10, 120) if ack else None,
                        sent_dashboard=True,
                    )
                    alerts.append(alert)
                    db.add(alert)
            
            await db.commit()
            print(f"✅ أضفت {len(alerts)} تنبيه")

        # ── 5. سجل الأعطال ───────────────────────────────────────
        existing_failures = await db.execute(select(Failure).limit(1))
        if not existing_failures.scalar_one_or_none():
            now = datetime.utcnow()
            failures_data = [
                {"failure_type": "cooling",    "component": "ثرموستات المبرد",  "severity": "major",       "downtime_hours": 4.5,  "repair_cost": 185000, "ai_predicted": True,  "prediction_accuracy": 87.0},
                {"failure_type": "electrical", "component": "ريلي التشغيل",     "severity": "minor",       "downtime_hours": 1.5,  "repair_cost": 95000,  "ai_predicted": False, "prediction_accuracy": None},
                {"failure_type": "mechanical", "component": "سير التوزيع",      "severity": "critical",    "downtime_hours": 12.0, "repair_cost": 450000, "ai_predicted": True,  "prediction_accuracy": 91.0},
                {"failure_type": "fuel",       "component": "مضخة الوقود",      "severity": "major",       "downtime_hours": 6.0,  "repair_cost": 280000, "ai_predicted": True,  "prediction_accuracy": 78.0},
                {"failure_type": "cooling",    "component": "مروحة التبريد",    "severity": "minor",       "downtime_hours": 2.0,  "repair_cost": 120000, "ai_predicted": False, "prediction_accuracy": None},
                {"failure_type": "electrical", "component": "بطارية التشغيل",   "severity": "major",       "downtime_hours": 3.0,  "repair_cost": 250000, "ai_predicted": True,  "prediction_accuracy": 82.0},
            ]
            
            for i, (gen, fd) in enumerate(zip(generators * 2, failures_data)):
                ft = now - timedelta(days=random.randint(5, 60))
                rt = ft + timedelta(hours=fd["downtime_hours"])
                f = Failure(
                    generator_id=gen.generator_id,
                    generator_name=gen.name,
                    failure_time=ft,
                    resolved_time=rt,
                    downtime_hours=fd["downtime_hours"],
                    failure_type=fd["failure_type"],
                    component=fd["component"],
                    description=f"عطل في {fd['component']} للمولد {gen.name}",
                    severity=fd["severity"],
                    ai_predicted=fd["ai_predicted"],
                    prediction_accuracy=fd["prediction_accuracy"],
                    repair_cost=fd["repair_cost"],
                    repaired_by="فريق الصيانة",
                    is_resolved=True,
                )
                db.add(f)
            
            await db.commit()
            print(f"✅ أضفت {len(failures_data)} عطل")

        # ── 6. سجل التدقيق ───────────────────────────────────────
        existing_logs = await db.execute(select(AuditLog).limit(1))
        if not existing_logs.scalar_one_or_none():
            now = datetime.utcnow()
            actions = [
                ("LOGIN",      "auth",        None,          "تسجيل دخول مدير النظام"),
                ("CREATE",     "work_order",  None,          "إنشاء أمر عمل جديد"),
                ("UPDATE",     "generator",   None,          "تحديث بيانات المولد"),
                ("ACKNOWLEDGE","alert",       None,          "تأكيد استلام تنبيه حرج"),
                ("CREATE",     "user",        None,          "إضافة مستخدم جديد"),
                ("DELETE",     "spare_part",  None,          "حذف قطعة غيار منتهية الصلاحية"),
                ("UPDATE",     "organization",None,          "تحديث بيانات المؤسسة"),
                ("LOGIN",      "auth",        None,          "تسجيل دخول مهندس"),
            ]
            
            for i, (action, resource, rid, desc) in enumerate(actions):
                log = AuditLog(
                    timestamp=now - timedelta(hours=i * 3),
                    user_name="مدير النظام" if i % 2 == 0 else "المهندس أحمد",
                    user_role="admin" if i % 2 == 0 else "engineer",
                    action=action,
                    resource=resource,
                    description=desc,
                    ip_address="192.168.1.10" if i % 2 == 0 else "192.168.1.20",
                )
                db.add(log)
            
            await db.commit()
            print("✅ أضفت سجلات التدقيق")

    print("\n🎉 تم تجهيز جميع البيانات التجريبية بنجاح!")
    print(f"   المؤسسات: 5 | قطع الغيار: 14 | الأعطال: 6 | سجلات التدقيق: 8")
    print(f"   القراءات: {len(generators) * 1440} | التنبيهات: {len(generators) * 5}")


if __name__ == "__main__":
    asyncio.run(main())
