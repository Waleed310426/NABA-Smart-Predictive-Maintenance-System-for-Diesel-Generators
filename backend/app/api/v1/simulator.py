"""محاكي بيانات الحساسات اللحظية"""
from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.core.database import get_db, engine
from app.core.security import get_current_user
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.models.alert import Alert
from app.core.websocket import ws_manager
import asyncio
import random
import json
from datetime import datetime

router = APIRouter()

# حالة المحاكي
_sim_state = {"running": False, "scenario": "normal", "task": None}

SCENARIOS = {
    "normal": {
        "coolant_temp": (75, 90),
        "oil_pressure": (3.5, 4.5),
        "fuel_level_pct": (60, 80),
        "vibration_rms": (0.5, 1.5),
        "current_amp": (200, 350),
        "voltage_v": (220, 240),
        "frequency_hz": (49.8, 50.2),
        "rpm": (1480, 1520),
    },
    "overheating": {
        "coolant_temp": (100, 115),
        "oil_pressure": (2.8, 3.5),
        "fuel_level_pct": (40, 60),
        "vibration_rms": (1.8, 3.0),
        "current_amp": (350, 450),
        "voltage_v": (210, 225),
        "frequency_hz": (49.5, 50.0),
        "rpm": (1520, 1560),
    },
    "low_oil": {
        "coolant_temp": (80, 95),
        "oil_pressure": (1.2, 2.0),
        "fuel_level_pct": (50, 70),
        "vibration_rms": (2.0, 3.5),
        "current_amp": (180, 320),
        "voltage_v": (215, 235),
        "frequency_hz": (49.7, 50.3),
        "rpm": (1450, 1510),
    },
    "critical": {
        "coolant_temp": (108, 120),
        "oil_pressure": (0.8, 1.5),
        "fuel_level_pct": (10, 30),
        "vibration_rms": (3.5, 5.0),
        "current_amp": (450, 550),
        "voltage_v": (200, 215),
        "frequency_hz": (48.5, 49.5),
        "rpm": (1380, 1450),
    },
}


def _rand(lo, hi, decimals=2):
    return round(random.uniform(lo, hi), decimals)


async def _simulate_loop(scenario: str, running_hours_start: float):
    """حلقة المحاكاة الرئيسية"""
    AsyncSession_ = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    params = SCENARIOS.get(scenario, SCENARIOS["normal"])
    hours = running_hours_start

    while _sim_state["running"]:
        try:
            async with AsyncSession_() as db:
                result = await db.execute(select(Generator).where(Generator.is_active == True))
                generators = result.scalars().all()

                for gen in generators:
                    # تنويع القراءات بين المولدات
                    noise = random.uniform(-3, 3)
                    reading = SensorReading(
                        generator_id=gen.generator_id,
                        timestamp=datetime.utcnow(),
                        coolant_temp=_rand(*params["coolant_temp"]) + noise,
                        oil_pressure=_rand(*params["oil_pressure"]),
                        fuel_level_pct=_rand(*params["fuel_level_pct"]),
                        vibration_rms=_rand(*params["vibration_rms"]),
                        current_amp=_rand(*params["current_amp"]),
                        voltage_v=_rand(*params["voltage_v"]),
                        frequency_hz=_rand(*params["frequency_hz"]),
                        oil_temp=_rand(*params["coolant_temp"]) - 10 + noise,
                        power_kw=round(_rand(*params["current_amp"]) * _rand(*params["voltage_v"]) * 0.001 * 1.732 * 0.9, 1),
                        rpm=_rand(*params["rpm"], decimals=0),
                        running_hours=hours,
                        data_quality=100,
                    )
                    db.add(reading)

                    # إرسال عبر WebSocket
                    payload = {
                        "generator_id": str(gen.generator_id),
                        "coolant_temp": reading.coolant_temp,
                        "oil_pressure": reading.oil_pressure,
                        "fuel_level_pct": reading.fuel_level_pct,
                        "vibration_rms": reading.vibration_rms,
                        "current_amp": reading.current_amp,
                        "voltage_v": reading.voltage_v,
                        "frequency_hz": reading.frequency_hz,
                        "timestamp": reading.timestamp.isoformat(),
                    }
                    await ws_manager.broadcast(str(gen.generator_id), json.dumps(payload))

                    # إنشاء تنبيه إذا كانت القراءات خطيرة
                    if scenario in ("overheating", "critical") and reading.coolant_temp > 105:
                        existing = await db.execute(
                            select(Alert).where(
                                Alert.generator_id == gen.generator_id,
                                Alert.acknowledged == False,
                                Alert.title.contains("حرارة")
                            )
                        )
                        if not existing.scalar_one_or_none():
                            alert = Alert(
                                generator_id=gen.generator_id,
                                severity="critical" if reading.coolant_temp > 112 else "high",
                                title="إنذار ارتفاع حرارة عالية",
                                message_ar=f"حرارة المبرد وصلت {reading.coolant_temp:.1f}°C وتجاوزت الحد الآمن",
                                sent_dashboard=True,
                            )
                            db.add(alert)

                    if scenario in ("low_oil", "critical") and reading.oil_pressure < 1.8:
                        existing = await db.execute(
                            select(Alert).where(
                                Alert.generator_id == gen.generator_id,
                                Alert.acknowledged == False,
                                Alert.title.contains("ضغط الزيت")
                            )
                        )
                        if not existing.scalar_one_or_none():
                            alert = Alert(
                                generator_id=gen.generator_id,
                                severity="high",
                                title="انخفاض ضغط الزيت",
                                message_ar=f"ضغط الزيت انخفض إلى {reading.oil_pressure:.2f} bar",
                                sent_dashboard=True,
                            )
                            db.add(alert)

                await db.commit()
                hours += 5 / 3600  # زيادة ساعات التشغيل

        except Exception as e:
            print(f"[Simulator] خطأ: {e}")

        await asyncio.sleep(5)  # كل 5 ثواني


@router.post("/start")
async def start_simulator(
    background_tasks: BackgroundTasks,
    scenario: str = "normal",
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    if _sim_state["running"]:
        return {"message": "المحاكي يعمل بالفعل", "scenario": _sim_state["scenario"]}

    if scenario not in SCENARIOS:
        scenario = "normal"

    # الحصول على ساعات التشغيل الحالية
    result = await db.execute(select(Generator).where(Generator.is_active == True).limit(1))
    gen = result.scalar_one_or_none()
    hours_start = gen.avg_daily_hours * 365 if gen else 8760.0

    _sim_state["running"] = True
    _sim_state["scenario"] = scenario

    async def run():
        await _simulate_loop(scenario, hours_start)

    background_tasks.add_task(run)
    return {"message": f"تم تشغيل المحاكي بسيناريو '{scenario}'", "scenario": scenario}


@router.post("/stop")
async def stop_simulator(current_user: dict = Depends(get_current_user)):
    _sim_state["running"] = False
    return {"message": "تم إيقاف المحاكي"}


@router.get("/status")
async def simulator_status(current_user: dict = Depends(get_current_user)):
    return {
        "running": _sim_state["running"],
        "scenario": _sim_state["scenario"],
        "available_scenarios": list(SCENARIOS.keys()),
    }
