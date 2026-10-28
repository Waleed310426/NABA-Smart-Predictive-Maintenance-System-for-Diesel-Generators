import sys
import os
import asyncio

# إضافة مسار backend للنظام
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import engine, Base
# Import all models to populate Base.metadata
from app.models.user import User
from app.models.organization import Organization
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.models.prediction import Prediction
from app.models.alert import Alert
from app.models.maintenance_log import MaintenanceLog
from app.models.work_order import WorkOrder
from app.models.spare_part import SparePart
from app.models.failure import Failure
from app.models.audit_log import AuditLog

async def reset_db():
    print("Dropping all tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    print("All tables dropped.")

if __name__ == "__main__":
    asyncio.run(reset_db())
