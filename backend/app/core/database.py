"""اتصال قاعدة البيانات - SQLAlchemy Async"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

is_sqlite = settings.DATABASE_URL.startswith("sqlite")

engine_kwargs = {
    "echo": settings.DEBUG,
}
if not is_sqlite:
    engine_kwargs["pool_size"]    = 10
    engine_kwargs["max_overflow"] = 20
    engine_kwargs["pool_pre_ping"] = True
else:
    # SQLite لا يدعم pool
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

async def init_db():
    # استيراد كل النماذج لضمان تسجيلها قبل create_all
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

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("[DB] Tables are ready")