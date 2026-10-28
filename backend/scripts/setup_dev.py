"""
سكريبت التهيئة الكاملة — يُنشئ قاعدة البيانات ويُضيف بيانات تجريبية
Run: python scripts/setup_dev.py
"""
import asyncio
import sys
import os
import uuid
from datetime import datetime, timedelta, date
import random

# إضافة مسار الباك إند
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.database import engine, init_db, AsyncSessionLocal
from app.core.security import hash_password
from app.models import User, Generator, SensorReading, Prediction, Alert, MaintenanceLog


async def clear_and_setup():
    print("=" * 55)
    print("  PPMIS — إعداد قاعدة البيانات التطويرية")
    print("=" * 55)

    # إنشاء الجداول
    await init_db()

    async with AsyncSessionLocal() as db:
        # ══════════════════════════════════════════
        # 1. المستخدمون
        # ══════════════════════════════════════════
        users_data = [
            {"name": "وليد العنسي", "phone": "773157823", "password": "admin123", "role": "admin",      "whatsapp": "773157823"},
            {"name": "فاروق",   "phone": "773599055", "password": "admin123", "role": "supervisor", "whatsapp": "773599055"},
            {"name": "حمزة",   "phone": "775055370", "password": "admin123", "role": "technician", "whatsapp": "775055370"},
        ]
        created_users = []
        for ud in users_data:
            u = User(
                user_id=str(uuid.uuid4()),
                name=ud["name"],
                phone=ud["phone"],
                password_hash=hash_password(ud["password"]),
                role=ud["role"],
                whatsapp_number=ud.get("whatsapp"),
                is_active=True,
                subscription_plan="premium",
            )
            db.add(u)
            created_users.append(u)
            print(f"  ✓ مستخدم: {ud['name']} ({ud['phone']})")

        await db.flush()

        # ══════════════════════════════════════════
        # 2. المولدات
        # ══════════════════════════════════════════
        generators_data = [
            {
                "name":        "مولد المستشفى الرئيسي",
                "location":    "مستشفى الجمهورية — صنعاء",
                "model":       "Perkins 4016-61TRG3",
                "capacity_kva":1250,
                "scenario":    "healthy",
                "serial":      "PK-YEM-001",
            },
            {
                "name":     "مولد مركز الاتصالات",
                "location": "برج الاتصالات — عمّان",
                "model":    "Perkins 4008-30TAG3",
                "capacity_kva": 800,
                "scenario": "warning",
                "serial":   "PK-JOR-001",
            },
            {
                "name":     "مولد المطار الاحتياطي",
                "location": "مطار صنعاء الدولي",
                "model":    "Perkins 4016-46TRG",
                "capacity_kva": 2000,
                "scenario": "pre_failure",
                "serial":   "PK-YEM-002",
            },
            {
                "name":     "مولد مصنع الأسمنت",
                "location": "المنطقة الصناعية — عدن",
                "model":    "Perkins 2206A-E13TAG3",
                "capacity_kva": 500,
                "scenario": "danger",
                "serial":   "PK-YEM-003",
            },
        ]

        created_gens = []
        for gd in generators_data:
            g = Generator(
                generator_id=str(uuid.uuid4()),
                owner_id=created_users[0].user_id,
                name=gd["name"],
                location=gd["location"],
                model=gd["model"],
                capacity_kva=gd["capacity_kva"],
                serial_number=gd["serial"],
                install_date=datetime(2022, 1, 1),
                avg_daily_hours=20.0,
                device_token=str(uuid.uuid4()),
                is_active=True,
                subscription_plan="premium",
            )
            db.add(g)
            created_gens.append((g, gd["scenario"]))
            print(f"  ✓ مولد: {gd['name']}")

        await db.flush()

        # ══════════════════════════════════════════
        # 3. القراءات (24 ساعة × كل 5 دقائق = 288 قراءة)
        # ══════════════════════════════════════════
        SCENARIOS = {
            "healthy": {
                "coolant_temp":   (70, 82),
                "oil_temp":       (80, 92),
                "oil_pressure":   (3.5, 4.5),
                "vibration_rms":  (0.3, 0.8),
                "fuel_level_pct": (70, 85),
                "current_amp":    (80, 95),
                "voltage_v":      (218, 222),
                "rpm":            (1490, 1510),
            },
            "warning": {
                "coolant_temp":   (88, 96),
                "oil_temp":       (110, 122),
                "oil_pressure":   (2.0, 2.8),
                "vibration_rms":  (2.0, 3.5),
                "fuel_level_pct": (18, 28),
                "current_amp":    (95, 110),
                "voltage_v":      (212, 220),
                "rpm":            (1480, 1520),
            },
            "pre_failure": {
                "coolant_temp":   (96, 103),
                "oil_temp":       (124, 131),
                "oil_pressure":   (1.5, 2.0),
                "vibration_rms":  (3.5, 5.5),
                "fuel_level_pct": (10, 18),
                "current_amp":    (108, 120),
                "voltage_v":      (208, 216),
                "rpm":            (1460, 1540),
            },
            "danger": {
                "coolant_temp":   (103, 112),
                "oil_temp":       (130, 140),
                "oil_pressure":   (0.8, 1.5),
                "vibration_rms":  (5.5, 8.0),
                "fuel_level_pct": (5, 12),
                "current_amp":    (118, 135),
                "voltage_v":      (200, 210),
                "rpm":            (1430, 1560),
            },
        }

        RISK_CLASS = {"healthy": 0, "warning": 1, "pre_failure": 1, "danger": 2}
        RISK_PROB  = {"healthy": 0.05, "warning": 0.42, "pre_failure": 0.68, "danger": 0.87}
        CAUSES = {
            "healthy":     ("تشغيل طبيعي", "لا تحتاج إجراء"),
            "warning":     ("ارتفاع حرارة الرديتر وانخفاض الوقود", "تحقق من نظام التبريد وأعد تعبئة الوقود"),
            "pre_failure": ("تدهور زيت المحرك مع ضعف الاهتزازات", "قم بتغيير الزيت وفحص تعادل المولد فوراً"),
            "danger":      ("فشل وشيك — ضغط زيت حرج واهتزاز مفرط", "أوقف المولد فوراً واتصل بالفني"),
        }

        now = datetime.utcnow()
        readings_count = 0

        for gen, scenario in created_gens:
            sc = SCENARIOS[scenario]
            predictions_to_create = []
            alerts_to_create      = []

            for i in range(288):   # 24 ساعة × 5 دقائق
                t = now - timedelta(minutes=5 * (288 - i))

                def rv(key): return round(random.uniform(*sc[key]) + random.gauss(0, 0.2), 2)

                reading = SensorReading(
                    generator_id=gen.generator_id,
                    timestamp=t,
                    coolant_temp=rv("coolant_temp"),
                    oil_temp=rv("oil_temp"),
                    oil_pressure=round(random.uniform(*sc["oil_pressure"]), 2),
                    vibration_x=round(random.uniform(*sc["vibration_rms"]) * 0.6, 3),
                    vibration_y=round(random.uniform(*sc["vibration_rms"]) * 0.5, 3),
                    vibration_z=round(random.uniform(*sc["vibration_rms"]) * 0.4, 3),
                    vibration_rms=round(random.uniform(*sc["vibration_rms"]), 3),
                    current_amp=rv("current_amp"),
                    voltage_v=rv("voltage_v"),
                    frequency_hz=round(random.uniform(49.8, 50.2), 2),
                    power_kw=round(random.uniform(80, 95) * gen.capacity_kva / 100, 1),
                    fuel_level_pct=rv("fuel_level_pct"),
                    running_hours=round(500 + i * 5 / 60, 1),
                    rpm=int(random.uniform(*sc["rpm"])),
                    data_quality=100,
                )
                db.add(reading)
                readings_count += 1

                # تنبؤ كل 30 دقيقة
                if i % 6 == 0:
                    cause, action = CAUSES[scenario]
                    pred = Prediction(
                        generator_id=gen.generator_id,
                        timestamp=t,
                        risk_class=RISK_CLASS[scenario],
                        risk_probability=round(RISK_PROB[scenario] + random.gauss(0, 0.03), 3),
                        predicted_cause=cause,
                        recommended_action=action,
                        model_version="rule_v1",
                        model_type="rule_based",
                        confidence=round(0.85 + random.gauss(0, 0.05), 2),
                    )
                    db.add(pred)
                    predictions_to_create.append(pred)

            await db.flush()

            # تنبيهات
            if scenario in ("warning", "pre_failure", "danger"):
                sev = "high" if scenario == "warning" else "critical"
                cause, action = CAUSES[scenario]
                for j in range(3 if scenario == "danger" else 1):
                    alert = Alert(
                        generator_id=gen.generator_id,
                        timestamp=now - timedelta(hours=random.randint(1, 12)),
                        severity=sev,
                        title=f"تنبيه {sev.upper()}: {gen.name}",
                        message_ar=f"{cause}\n\nالإجراء المطلوب: {action}",
                        acknowledged=j > 1,
                        escalated=scenario == "danger",
                        escalation_level=1 if scenario == "danger" else 0,
                        sent_dashboard=True,
                    )
                    db.add(alert)

            print(f"  ✓ بيانات {gen.name}: 288 قراءة، {len(predictions_to_create)} تنبؤ")

        # ══════════════════════════════════════════
        # 4. سجلات الصيانة
        # ══════════════════════════════════════════
        import json
        maintenance_records = [
            {
                "generator_id": created_gens[0][0].generator_id,
                "visit_date": date(2026, 7, 15),
                "technician_name": "أحمد محمد",
                "issue_found": "ارتفاع طفيف في حرارة الرديتر عن الحد الطبيعي",
                "action_taken": "تنظيف مبرد الهواء وإضافة سائل التبريد",
                "parts_replaced": json.dumps(["سائل تبريد"]),
                "total_cost_usd": 45,
                "prediction_was_correct": True,
            },
            {
                "generator_id": created_gens[1][0].generator_id,
                "visit_date": date(2026, 8, 1),
                "technician_name": "محمد علي",
                "issue_found": "انخفاض ضغط الزيت وزيادة الاهتزاز",
                "action_taken": "تغيير زيت المحرك وضبط الموازنة الديناميكية",
                "parts_replaced": json.dumps(["زيت محرك 15L", "فلتر زيت"]),
                "total_cost_usd": 185,
                "prediction_was_correct": True,
            },
        ]

        for mr in maintenance_records:
            log = MaintenanceLog(
                generator_id=mr["generator_id"],
                visit_date=mr["visit_date"],
                technician_name=mr["technician_name"],
                issue_found=mr["issue_found"],
                action_taken=mr["action_taken"],
                parts_replaced=mr["parts_replaced"],
                total_cost_usd=mr["total_cost_usd"],
                prediction_was_correct=mr["prediction_was_correct"],
            )
            db.add(log)

        await db.commit()

        print(f"\n{'=' * 55}")
        print(f"  ✅ تم الإعداد بنجاح!")
        print(f"  📊 {readings_count} قراءة حساس")
        print(f"  👥 {len(users_data)} مستخدمين")
        print(f"  ⚙️  {len(generators_data)} مولدات")
        print(f"  🔧 {len(maintenance_records)} سجلات صيانة")
        print(f"{'=' * 55}")
        print(f"\n  🔑 بيانات الدخول:")
        for ud in users_data:
            print(f"     {ud['phone']} / {ud['password']} — {ud['name']}")
        print(f"\n  🚀 شغّل الخادم:")
        print(f"     uvicorn app.main:app --reload --port 8000")
        print(f"{'=' * 55}\n")


if __name__ == "__main__":
    asyncio.run(clear_and_setup())
