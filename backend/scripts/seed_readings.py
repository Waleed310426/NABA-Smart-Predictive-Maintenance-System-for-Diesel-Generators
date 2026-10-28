"""
سكريبت إضافة قراءات تجريبية للمولدات الموجودة فقط
يُعالج الأعطال: لا يحاول تكرار المستخدمين أو المولدات
Run: python scripts/seed_readings.py
"""
import asyncio
import sys
import os
import uuid
from datetime import datetime, timedelta
import random

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.database import init_db, AsyncSessionLocal
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.models.prediction import Prediction
from app.models.alert import Alert
from app.models.maintenance_log import MaintenanceLog
from sqlalchemy import select, delete


SCENARIOS = {
    "مولد المستشفى الرئيسي": "healthy",
    "مولد مركز الاتصالات": "warning",
    "مولد المطار الاحتياطي": "pre_failure",
    "مولد مصنع الأسمنت": "danger",
}

SCENARIO_PARAMS = {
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

RISK_CLASS  = {"healthy": 0, "warning": 1, "pre_failure": 1, "danger": 2}
RISK_PROB   = {"healthy": 0.05, "warning": 0.42, "pre_failure": 0.68, "danger": 0.87}
CAUSES = {
    "healthy":     ("تشغيل طبيعي", "لا تحتاج إجراء"),
    "warning":     ("ارتفاع حرارة الرديتر وانخفاض الوقود", "تحقق من نظام التبريد وأعد تعبئة الوقود"),
    "pre_failure": ("تدهور زيت المحرك مع ضعف الاهتزازات", "قم بتغيير الزيت وفحص تعادل المولد فوراً"),
    "danger":      ("فشل وشيك — ضغط زيت حرج واهتزاز مفرط", "أوقف المولد فوراً واتصل بالفني"),
}


async def seed_readings():
    print("=" * 55)
    print("  PPMIS - اضافة قراءات تجريبية")
    print("=" * 55)

    await init_db()

    async with AsyncSessionLocal() as db:
        # احذف القراءات والتنبؤات والتنبيهات القديمة
        await db.execute(delete(Alert))
        await db.execute(delete(Prediction))
        await db.execute(delete(SensorReading))
        await db.commit()
        print("  تم حذف البيانات القديمة")

        # احضر المولدات الموجودة
        result = await db.execute(select(Generator).where(Generator.is_active == True))
        generators = result.scalars().all()
        print(f"  المولدات الموجودة: {len(generators)}")

        now = datetime.utcnow()
        total_readings = 0

        for gen in generators:
            # حدد السيناريو حسب اسم المولد
            scenario = SCENARIOS.get(gen.name, "healthy")
            sc = SCENARIO_PARAMS[scenario]
            cause, action = CAUSES[scenario]

            print(f"\n  المولد: {gen.name} | السيناريو: {scenario}")

            # أنشئ 288 قراءة (24 ساعة كل 5 دقائق)
            readings_batch = []
            for i in range(288):
                t = now - timedelta(minutes=5 * (288 - i))

                def rv(key): return round(random.uniform(*sc[key]) + random.gauss(0, 0.1), 2)

                r = SensorReading(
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
                    running_hours=round(1200 + i * 5 / 60, 1),
                    rpm=int(random.uniform(*sc["rpm"])),
                    data_quality=100,
                )
                readings_batch.append(r)

            db.add_all(readings_batch)
            await db.flush()
            total_readings += len(readings_batch)
            print(f"    [OK] {len(readings_batch)} قراءة تمت اضافتها")

            # أنشئ تنبؤاً واحداً حديثاً
            pred = Prediction(
                generator_id=gen.generator_id,
                risk_class=RISK_CLASS[scenario],
                risk_probability=RISK_PROB[scenario],
                predicted_cause=cause,
                recommended_action=action,
                feature_snapshot={"scenario": scenario},
                model_version="rule_v1",
                model_type="rule_based",
                confidence=round(RISK_PROB[scenario] * 0.9 + 0.05, 2),
            )
            db.add(pred)
            await db.flush()

            # أنشئ تنبيهاً إذا كان الخطر > 0
            if RISK_CLASS[scenario] > 0:
                severity = "critical" if RISK_CLASS[scenario] == 2 else "high"
                alert = Alert(
                    generator_id=gen.generator_id,
                    prediction_id=pred.prediction_id,
                    severity=severity,
                    title=f"تنبيه: {gen.name}",
                    message_ar=cause,
                    message_en=f"Alert for {gen.name}: {cause}",
                    sent_dashboard=True,
                )
                db.add(alert)

        await db.commit()
        print(f"\n[OK] تم اضافة {total_readings} قراءة بنجاح!")
        print("  يمكنك الآن تشغيل النظام وسترى البيانات الحقيقية")


asyncio.run(seed_readings())
