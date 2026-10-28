"""API استقبال قراءات الحساسات"""
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.sensor_reading import SensorReading
from app.models.generator import Generator
from app.services.ai_service import analyze_reading
from app.services.alert_service import create_alert
from app.services.whatsapp_service import send_whatsapp
from app.core.websocket import ws_manager
from app.schemas.reading import SensorReadingCreate, BulkReadingCreate
from sqlalchemy import select
import uuid

router = APIRouter()


async def verify_token(x_device_token: str = Header(...)):
    if not x_device_token or len(x_device_token) < 10:
        raise HTTPException(status_code=401, detail="Device token غير صالح")
    return x_device_token


@router.post("/ingest")
async def ingest_reading(
    reading: SensorReadingCreate,
    db: AsyncSession = Depends(get_db),
    token: str = Depends(verify_token),
):
    """استقبال قراءة واحدة من ESP32"""
    gen_result = await db.execute(
        select(Generator).where(
            Generator.generator_id == reading.generator_id,
            Generator.device_token == token,
            Generator.is_active == True,
        )
    )
    generator = gen_result.scalar_one_or_none()
    if not generator:
        raise HTTPException(status_code=401, detail="Token غير مطابق للمولد")

    reading_data = reading.dict(exclude={"generator_id"})
    db_reading = SensorReading(generator_id=reading.generator_id, **reading_data)
    db.add(db_reading)
    await db.flush()

    prediction = await analyze_reading(db, reading.dict(), reading.generator_id)
    await db.commit()

    await ws_manager.broadcast(str(reading.generator_id), {
        "type": "reading",
        "data": reading.dict(default=str),
        "prediction": prediction,
    })

    if prediction["risk_class"] >= 1:
        alert = await create_alert(db, reading.generator_id, prediction, generator.name, generator.location)
        await db.commit()
        await ws_manager.broadcast_alert({
            "generator_id": str(reading.generator_id),
            "generator_name": generator.name,
            "severity": alert.severity,
            "message": alert.message_ar,
        })

    return {
        "status": "ok",
        "reading_id": db_reading.reading_id,
        "risk_class": prediction["risk_class"],
        "risk_probability": prediction["risk_probability"],
    }


@router.post("/bulk")
async def ingest_bulk(
    bulk: BulkReadingCreate,
    db: AsyncSession = Depends(get_db),
    token: str = Depends(verify_token),
):
    """استقبال مجموعة قراءات مخزنة (Store & Forward)"""
    results = []
    for reading in bulk.readings:
        try:
            db_reading = SensorReading(generator_id=reading.generator_id, **reading.dict(exclude={"generator_id"}), is_offline_sync=True)
            db.add(db_reading)
            results.append({"status": "ok"})
        except Exception as e:
            results.append({"status": "error", "detail": str(e)})
    await db.commit()
    return {"processed": len(results), "results": results}
