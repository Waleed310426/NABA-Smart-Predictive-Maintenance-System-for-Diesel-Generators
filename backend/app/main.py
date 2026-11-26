"""
نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل
NABA — Smart Predictive Maintenance System for Diesel Generators
FastAPI Application Entry Point
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
import uuid
import bcrypt

from app.config import settings
from app.core.database import init_db, AsyncSessionLocal
from app.core.websocket import ws_manager
from app.api.v1 import auth, generators, readings, alerts, maintenance
from app.api.v1 import users, work_orders
from app.api.v1 import organizations, spare_parts, failures, audit_logs
from app.api.v1 import predictions, kpis, simulator
from app.mqtt.subscriber import start_mqtt_client
from app.models.user import User
from sqlalchemy import select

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
                # تحديث كلمة المرور لضمان صحتها دائماً
                existing.password_hash = pw_hash
                existing.is_active = True
                print(f"[SEED] تحديث: {u['name']} ({u['phone']})")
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
                print(f"[SEED] إنشاء: {u['name']} ({u['phone']})")
        await db.commit()
    print("[SEED] المستخدمون جاهزون [OK]")



@asynccontextmanager
async def lifespan(app: FastAPI):
    print("=" * 50)
    print(f"  NABA (نَبَأ) v{settings.APP_VERSION} - جار التشغيل")
    print("=" * 50)

    # تهيئة قاعدة البيانات
    await init_db()
    print("[DB] قاعدة البيانات جاهزة")

    # ضمان وجود المستخدمين الأساسيين دائماً
    await seed_default_users()

    # تشغيل MQTT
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


@app.websocket("/ws/{generator_id}")
async def websocket_endpoint(websocket: WebSocket, generator_id: str):
    """WebSocket للبيانات اللحظية"""
    await ws_manager.connect(websocket, generator_id)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, generator_id)


@app.get("/")
async def root():
    return {
        "system": "نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA — Smart Predictive Maintenance System for Diesel Generators",
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/api/docs",
        "ws_connections": ws_manager.total_connections,
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "version": settings.APP_VERSION}