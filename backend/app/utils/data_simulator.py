"""
Data Simulator — محاكي بيانات المولدات
يولد بيانات واقعية تماماً لاختبار النظام بدون ESP32 حقيقي
سيناريوهات: سليم، تحذير مبكر، قبيل العطل، عطل حالي
"""
import asyncio
import uuid
import random
import math
from datetime import datetime, timedelta
from typing import Optional

import httpx

# ───────────────────────────────────────────────
# اعدادات
# ───────────────────────────────────────────────
API_BASE   = "http://localhost:8000"
INTERVAL_S = 10  # كل 10 ثوانٍ (مثل ESP32 الحقيقي)


# ───────────────────────────────────────────────
# معلمات المولدات التجريبية
# ───────────────────────────────────────────────
DEMO_GENERATORS = [
    {
        "generator_id": None,
        "name":         "مولد مصنع الثلج - صنعاء",
        "location":     "صنعاء، شارع الستين",
        "latitude":     15.3694,
        "longitude":    44.1910,
        "model":        "Perkins 1104A-44",
        "capacity_kva": 100.0,
        "device_token": "SIM-GEN-001",
        "scenario":     "healthy",
    },
    {
        "generator_id": None,
        "name":         "مولد مستشفى العرضي - تعز",
        "location":     "تعز، حي المدينة",
        "latitude":     13.5789,
        "longitude":    44.0218,
        "model":        "Perkins 1106A-70TAG4",
        "capacity_kva": 250.0,
        "device_token": "SIM-GEN-002",
        "scenario":     "warning",
    },
    {
        "generator_id": None,
        "name":         "مولد برج التجاري - عدن",
        "location":     "عدن، المنصورة",
        "latitude":     12.7855,
        "longitude":    45.0187,
        "model":        "Perkins 2806A-E18TAG1A",
        "capacity_kva": 500.0,
        "device_token": "SIM-GEN-003",
        "scenario":     "pre_failure",
    },
    {
        "generator_id": None,
        "name":         "مولد فندق القمة - اب",
        "location":     "اب، وسط المدينة",
        "latitude":     13.9776,
        "longitude":    44.1766,
        "model":        "Perkins 1103A-33G",
        "capacity_kva": 60.0,
        "device_token": "SIM-GEN-004",
        "scenario":     "healthy",
    },
]


class ReadingGenerator:
    """يولد قراءات حساسات واقعية حسب سيناريو محدد"""

    def __init__(self, scenario: str, generator_id: str):
        self.scenario      = scenario
        self.generator_id  = generator_id
        self.tick          = 0
        self.running_hours = random.uniform(150, 2000)
        self.fuel_level    = random.uniform(50, 95)

    def next_reading(self) -> dict:
        self.tick += 1
        self.running_hours += INTERVAL_S / 3600
        self.fuel_level = max(5, self.fuel_level - random.uniform(0.001, 0.003))

        t = self.tick
        noise = lambda scale=1: random.gauss(0, scale)

        if self.scenario == "healthy":
            return {
                "generator_id":  self.generator_id,
                "coolant_temp":  75 + 5 * math.sin(t / 100) + noise(1.5),
                "oil_temp":      85 + 3 * math.sin(t / 80)  + noise(1),
                "oil_pressure":  3.8 + 0.2 * math.sin(t / 60) + noise(0.1),
                "vibration_x":   0.5 + noise(0.1),
                "vibration_y":   0.4 + noise(0.1),
                "vibration_z":   0.3 + noise(0.05),
                "vibration_rms": 0.7 + noise(0.15),
                "current_amp":   85  + noise(3),
                "voltage_v":     220 + noise(2),
                "fuel_level_pct": self.fuel_level,
                "running_hours": self.running_hours,
                "timestamp":     datetime.utcnow().isoformat(),
            }

        elif self.scenario == "warning":
            heat_ramp = min(t * 0.05, 15)
            return {
                "generator_id":  self.generator_id,
                "coolant_temp":  88 + heat_ramp + noise(2),
                "oil_temp":      112 + heat_ramp * 0.5 + noise(2),
                "oil_pressure":  2.3 - t * 0.001 + noise(0.15),
                "vibration_x":   1.2 + noise(0.2),
                "vibration_y":   0.9 + noise(0.2),
                "vibration_z":   0.6 + noise(0.1),
                "vibration_rms": 1.8 + noise(0.3),
                "current_amp":   92  + noise(4),
                "voltage_v":     218 + noise(3),
                "fuel_level_pct": self.fuel_level,
                "running_hours": self.running_hours,
                "timestamp":     datetime.utcnow().isoformat(),
            }

        elif self.scenario == "pre_failure":
            heat  = 95 + min(t * 0.1, 10) + noise(3)
            press = max(1.6, 2.0 - t * 0.003 + noise(0.2))
            vib   = 4.0 + min(t * 0.02, 2) + noise(0.5)
            return {
                "generator_id":  self.generator_id,
                "coolant_temp":  heat,
                "oil_temp":      125 + noise(4),
                "oil_pressure":  press,
                "vibration_x":   vib * 0.6 + noise(0.3),
                "vibration_y":   vib * 0.5 + noise(0.3),
                "vibration_z":   vib * 0.3 + noise(0.2),
                "vibration_rms": vib,
                "current_amp":   98  + noise(5),
                "voltage_v":     215 + noise(4),
                "fuel_level_pct": self.fuel_level,
                "running_hours": self.running_hours,
                "timestamp":     datetime.utcnow().isoformat(),
            }

        else:  # failure
            return {
                "generator_id":  self.generator_id,
                "coolant_temp":  102 + noise(3),
                "oil_temp":      132 + noise(4),
                "oil_pressure":  1.2 + noise(0.2),
                "vibration_x":   5.5 + noise(0.8),
                "vibration_y":   5.0 + noise(0.7),
                "vibration_z":   4.0 + noise(0.6),
                "vibration_rms": 6.0 + noise(1),
                "current_amp":   110 + noise(8),
                "voltage_v":     210 + noise(6),
                "fuel_level_pct": max(5, self.fuel_level),
                "running_hours": self.running_hours,
                "timestamp":     datetime.utcnow().isoformat(),
            }


async def get_token(client: httpx.AsyncClient) -> Optional[str]:
    try:
        resp = await client.post(f"{API_BASE}/api/v1/auth/login", json={
            "phone": "0777000001",
            "password": "admin123",
        })
        if resp.status_code == 200:
            return resp.json().get("access_token")
        return None
    except Exception:
        return None


async def register_generators(client: httpx.AsyncClient, token: str) -> list:
    headers = {"Authorization": f"Bearer {token}"}
    registered = []
    for gen_cfg in DEMO_GENERATORS:
        try:
            payload = {
                "name":         gen_cfg["name"],
                "location":     gen_cfg["location"],
                "latitude":     gen_cfg.get("latitude"),
                "longitude":    gen_cfg.get("longitude"),
                "model":        gen_cfg["model"],
                "capacity_kva": gen_cfg["capacity_kva"],
                "device_token": gen_cfg["device_token"],
            }
            resp = await client.post(f"{API_BASE}/api/v1/generators", json=payload, headers=headers)
            if resp.status_code in (200, 201):
                data = resp.json()
                gen_cfg["generator_id"] = data.get("generator_id")
                print(f"[Sim] تسجيل: {gen_cfg['name']}")
            elif resp.status_code == 409:
                list_resp = await client.get(f"{API_BASE}/api/v1/generators", headers=headers)
                if list_resp.status_code == 200:
                    for g in list_resp.json():
                        if g.get("device_token") == gen_cfg["device_token"]:
                            gen_cfg["generator_id"] = g["generator_id"]
                            print(f"[Sim] موجود: {gen_cfg['name']}")
                            break
            registered.append(gen_cfg)
        except Exception as e:
            print(f"[Sim] خطا: {e}")
    return registered


async def send_reading(client: httpx.AsyncClient, reading: dict, device_token: str):
    try:
        resp = await client.post(
            f"{API_BASE}/api/v1/readings/ingest",
            json=reading,
            headers={"X-Device-Token": device_token},
            timeout=5,
        )
        if resp.status_code == 200:
            result = resp.json()
            risk   = result.get("prediction", {}).get("risk_class", 0)
            label  = ["سليم ✅", "تحذير ⚠️", "خطر 🔴"][risk]
            prob   = result.get("prediction", {}).get("risk_probability", 0) * 100
            print(f"[{device_token}] {label} — {prob:.1f}%")
    except Exception as e:
        print(f"[Sim] خطا ارسال: {e}")


async def run_simulator(duration_minutes: int = 60):
    print(f"\n{'='*55}")
    print(f"  PPMIS Data Simulator — المدة: {duration_minutes} دقيقة")
    print(f"{'='*55}\n")

    async with httpx.AsyncClient(timeout=10) as client:
        token = await get_token(client)
        if token:
            await register_generators(client, token)

        generators_sim = [
            (ReadingGenerator(g["scenario"], g["generator_id"]), g["device_token"])
            for g in DEMO_GENERATORS if g.get("generator_id")
        ]

        if not generators_sim:
            print("[Sim] لا مولدات مسجلة. شغّل الخادم اولاً.")
            return

        print(f"[Sim] {len(generators_sim)} مولد جاهز...\n")
        end_time = datetime.now() + timedelta(minutes=duration_minutes)

        while datetime.now() < end_time:
            tasks = [send_reading(client, gs.next_reading(), dt) for gs, dt in generators_sim]
            await asyncio.gather(*tasks, return_exceptions=True)
            await asyncio.sleep(INTERVAL_S)

    print(f"\n[Sim] انتهت المحاكاة ✓")


if __name__ == "__main__":
    import sys
    duration = int(sys.argv[1]) if len(sys.argv) > 1 else 60
    asyncio.run(run_simulator(duration_minutes=duration))
