"""
نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل
NABA — Smart Predictive Maintenance System for Diesel Generators
FastAPI Application Entry Point (Unified API + SPA Hosting Ready)
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from pathlib import Path
from datetime import datetime, timedelta
import asyncio
import json
import secrets
import uuid
import bcrypt

from app.config import settings
from app.core.database import init_db, AsyncSessionLocal
from app.core.websocket import ws_manager
from app.api.v1 import auth, generators, readings, alerts, maintenance
from app.api.v1 import users, work_orders
from app.api.v1 import organizations, spare_parts, failures, audit_logs
from app.api.v1 import predictions, kpis, simulator, reports, notifications
from app.mqtt.subscriber import start_mqtt_client
from app.models.user import User
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.models.prediction import Prediction
from app.models.alert import Alert
from app.models.spare_part import SparePart
from app.ai.inference.predictor import predictor
from sqlalchemy import select, func

FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"

# ══════════════════════════════════════════════════════
#  المستخدمون الافتراضيون — يتم ضمان وجودهم عند كل تشغيل
# ══════════════════════════════════════════════════════
SEED_USERS = [
    {
        "name":     "وليد العنسي",
        "phone":    "773157823",
        "password": "admin123",
        "role":     "admin",
        "whatsapp": "773157823",
    },
    {
        "name":     "فاروق",
        "phone":    "773599055",
        "password": "admin123",
        "role":     "supervisor",
        "whatsapp": "773599055",
    },
    {
        "name":     "حمزة",
        "phone":    "775055370",
        "password": "admin123",
        "role":     "technician",
        "whatsapp": "775055370",
    },
]


async def seed_default_users():
    """يضمن وجود المستخدمين الافتراضيين في قاعدة البيانات عند كل تشغيل"""
    async with AsyncSessionLocal() as db:
        for u in SEED_USERS:
            result = await db.execute(select(User).where(User.phone == u["phone"]))
            existing = result.scalar_one_or_none()
            pw_hash = bcrypt.hashpw(u["password"].encode(), bcrypt.gensalt()).decode()
            if existing:
                existing.password_hash = pw_hash
                existing.is_active = True
            else:
                user = User(
                    user_id=str(uuid.uuid4()),
                    name=u["name"],
                    phone=u["phone"],
                    password_hash=pw_hash,
                    role=u["role"],
                    whatsapp_number=u["whatsapp"],
                    is_active=True,
                    subscription_plan="premium",
                )
                db.add(user)
        await db.commit()
    print("[SEED] المستخدمون جاهزون [OK]")


async def seed_demo_data():
    """تعبئة بيانات تجريبية أولية للمولدات وقطع الغيار إذا كانت القاعدة فارغة (مناسب للاستضافة السحابية)"""
    async with AsyncSessionLocal() as db:
        gen_count = (await db.execute(select(func.count()).select_from(Generator))).scalar() or 0
        if gen_count == 0:
            demo_gens = [
                {
                    "name": "مولد A1 — المبنى الرئيسي",
                    "location": "المستودع الرئيسي",
                    "model": "Perkins 1104A-44G",
                    "capacity_kva": 350.0,
                    "reading": {"coolant_temp": 81.5, "oil_pressure": 4.1, "fuel_level_pct": 78.0, "vibration_rms": 0.9, "current_amp": 240.0, "voltage_v": 230.0, "frequency_hz": 50.0, "rpm": 1500, "oil_temp": 77.0, "running_hours": 1420.0},
                },
                {
                    "name": "مولد B2 — الطوارئ",
                    "location": "غرفة المولدات",
                    "model": "Perkins 1106A-70G",
                    "capacity_kva": 500.0,
                    "reading": {"coolant_temp": 95.5, "oil_pressure": 1.85, "fuel_level_pct": 54.0, "vibration_rms": 2.6, "current_amp": 360.0, "voltage_v": 223.0, "frequency_hz": 49.8, "rpm": 1520, "oil_temp": 94.0, "running_hours": 3890.0},
                },
                {
                    "name": "مولد C3 — الاحتياطي",
                    "location": "السطح",
                    "model": "Perkins 2206C-E13",
                    "capacity_kva": 750.0,
                    "reading": {"coolant_temp": 112.0, "oil_pressure": 1.2, "fuel_level_pct": 22.0, "vibration_rms": 4.1, "current_amp": 480.0, "voltage_v": 209.0, "frequency_hz": 49.0, "rpm": 1440, "oil_temp": 115.0, "running_hours": 6150.0},
                },
            ]
            now = datetime.utcnow()
            for idx, item in enumerate(demo_gens):
                gid = str(uuid.uuid4())
                g = Generator(
                    generator_id=gid,
                    name=item["name"],
                    location=item["location"],
                    model=item["model"],
                    capacity_kva=item["capacity_kva"],
                    serial_number=f"NABA-GEN-00{idx + 1}",
                    device_token=secrets.token_hex(16),
                    is_active=True,
                )
                db.add(g)
                await db.flush()

                r_data = item["reading"]
                sr = SensorReading(generator_id=gid, timestamp=now, **r_data)
                db.add(sr)

                pred = predictor.predict(r_data)
                p = Prediction(
                    generator_id=gid,
                    timestamp=now,
                    risk_class=int(pred.get("risk_class", 0)),
                    risk_probability=float(pred.get("risk_probability", 0.0)),
                    predicted_cause=pred.get("predicted_cause"),
                    recommended_action=pred.get("recommended_action"),
                    feature_snapshot=json.dumps(r_data),
                    model_version=str(pred.get("model_version", "naba_ml_v2.0"))[:20],
                    model_type=str(pred.get("model_type", "xgboost"))[:20],
                    confidence=float(pred.get("confidence", 0.95)),
                )
                db.add(p)

                if pred.get("risk_class", 0) > 0:
                    sev = "critical" if pred["risk_class"] == 2 else "high"
                    db.add(Alert(
                        generator_id=gid,
                        timestamp=now - timedelta(hours=idx + 1),
                        severity=sev,
                        title=f"تنبيه تنبؤي — {item['name']}",
                        message_ar=f"{pred.get('predicted_cause', 'خلل تشغيلي')} | الإجراء: {pred.get('recommended_action', '')}",
                        sent_dashboard=True,
                        acknowledged=(idx == 1),
                        response_time_minutes=14 if idx == 1 else None,
                    ))

        sp_count = (await db.execute(select(func.count()).select_from(SparePart))).scalar() or 0
        if sp_count == 0:
            default_parts = [
                ("SP-001", "ترموستات وسير تبريد المولد", "Thermostat & Cooling Belt", "تبريد", 12, 3, 180.0),
                ("SP-002", "فلتر زيت رئيسي ومضخة ضغط", "Oil Filter & Pressure Pump", "زيوت وفلاتر", 15, 4, 240.0),
                ("SP-003", "حزمة صيانة شاملة (فلاتر + زيوت + تبريد)", "Full Preventive Maintenance Kit", "صيانة شاملة", 8, 2, 650.0),
                ("SP-004", "طقم كراسي محرك (Engine Mounts)", "Engine Vibration Mount Kit", "ميكانيك", 10, 2, 320.0),
                ("SP-005", "فلتر وقود ديزل وفحّاص خطوط", "Diesel Fuel Filter Kit", "وقود", 18, 4, 140.0),
            ]
            for code, ar, en, cat, qty, mq, price in default_parts:
                db.add(SparePart(
                    part_number=code,
                    name=ar,
                    name_en=en,
                    category=cat,
                    quantity=qty,
                    min_quantity=mq,
                    unit_price=price,
                    currency="SAR",
                    location="المستودع الرئيسي",
                    is_active=True,
                ))
        await db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("=" * 50)
    print(f"  NABA (نَبَأ) v{settings.APP_VERSION} - جار التشغيل")
    print("=" * 50)

    await init_db()
    print("[DB] قاعدة البيانات جاهزة")

    await seed_default_users()
    await seed_demo_data()

    if not settings.DISABLE_MQTT:
        asyncio.create_task(start_mqtt_client())

    yield
    print("[نَبَأ - NABA] جار الايقاف...")


app = FastAPI(
    title="نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA",
    description="NABA — Smart Predictive Maintenance System for Diesel Generators | نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل",
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# تسجيل الـ Routes
app.include_router(auth.router,           prefix="/api/v1/auth",           tags=["Auth"])
app.include_router(generators.router,     prefix="/api/v1/generators",     tags=["Generators"])
app.include_router(readings.router,       prefix="/api/v1/readings",       tags=["Readings"])
app.include_router(alerts.router,         prefix="/api/v1/alerts",         tags=["Alerts"])
app.include_router(maintenance.router,    prefix="/api/v1/maintenance",    tags=["Maintenance"])
app.include_router(users.router,          prefix="/api/v1/users",          tags=["Users"])
app.include_router(work_orders.router,    prefix="/api/v1/work-orders",    tags=["WorkOrders"])
app.include_router(organizations.router,  prefix="/api/v1/organizations",  tags=["Organizations"])
app.include_router(spare_parts.router,    prefix="/api/v1/spare-parts",    tags=["SpareParts"])
app.include_router(failures.router,       prefix="/api/v1/failures",       tags=["Failures"])
app.include_router(audit_logs.router,     prefix="/api/v1/audit-logs",     tags=["AuditLogs"])
app.include_router(predictions.router,    prefix="/api/v1/predictions",    tags=["Predictions"])
app.include_router(kpis.router,           prefix="/api/v1/kpis",           tags=["KPIs"])
app.include_router(simulator.router,      prefix="/api/v1/simulator",      tags=["Simulator"])
app.include_router(reports.router,        prefix="/api/v1/reports",        tags=["Reports"])
app.include_router(notifications.router,  prefix="/api/v1/notifications",  tags=["Notifications"])


@app.websocket("/ws/{generator_id}")
async def websocket_endpoint(websocket: WebSocket, generator_id: str):
    """WebSocket للبيانات اللحظية"""
    await ws_manager.connect(websocket, generator_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, generator_id)


@app.get("/health")
async def health():
    return {"status": "healthy", "version": settings.APP_VERSION}


@app.get("/api/info")
async def api_info():
    return {
        "system": "نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA — Smart Predictive Maintenance System for Diesel Generators",
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/api/docs",
        "ws_connections": ws_manager.total_connections,
    }


# ══════════════════════════════════════════════════════
#  تقديم واجهة React المبنية (SPA) في النشر السحابي الموحد
# ══════════════════════════════════════════════════════
if (FRONTEND_DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST / "assets")), name="frontend-assets")


@app.get("/")
async def root():
    index_file = FRONTEND_DIST / "index.html"
    if index_file.is_file():
        return FileResponse(str(index_file))
    return await api_info()


@app.get("/{full_path:path}")
async def spa_fallback(full_path: str):
    if full_path.startswith("api/") or full_path.startswith("ws/"):
        raise HTTPException(status_code=404, detail="Endpoint not found")
    if FRONTEND_DIST.is_dir():
        dist_root = FRONTEND_DIST.resolve()
        candidate = (dist_root / full_path).resolve()
        if str(candidate).startswith(str(dist_root)) and candidate.is_file():
            return FileResponse(str(candidate))
        index_file = dist_root / "index.html"
        if index_file.is_file():
            return FileResponse(str(index_file))
    raise HTTPException(status_code=404, detail="Not found")
