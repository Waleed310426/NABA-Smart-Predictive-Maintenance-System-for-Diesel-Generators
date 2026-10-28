"""API ادارة المولدات"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.models.prediction import Prediction
from app.schemas.generator import GeneratorCreate, GeneratorUpdate, GeneratorResponse, GeneratorStatusResponse
from app.services.ai_service import get_latest_prediction
from typing import List
import uuid
import secrets

router = APIRouter()


@router.get("/")
async def list_generators(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Generator).where(Generator.is_active == True))
    generators = result.scalars().all()
    
    response = []
    for gen in generators:
        pred = await get_latest_prediction(db, gen.generator_id)
        latest_reading = await db.execute(
            select(SensorReading)
            .where(SensorReading.generator_id == gen.generator_id)
            .order_by(desc(SensorReading.timestamp))
            .limit(1)
        )
        lr = latest_reading.scalar_one_or_none()
        
        risk_prob = pred["risk_probability"] if pred else None
        if risk_prob is not None:
            health_score = round(max(0, min(100, (1 - risk_prob) * 100)))
            failure_risk = round(risk_prob * 100)
        else:
            health_score = 85 if lr else 0
            failure_risk = 0

        # تحديد الحالة بناء على risk_class أو القيم
        status = "normal"
        if not lr:
            status = "offline"
        elif pred:
            if pred["risk_class"] == 2:
                status = "danger"
            elif pred["risk_class"] == 1:
                status = "warning"
            else:
                status = "normal"

        response.append({
            "id": str(gen.generator_id),
            "generator_id": str(gen.generator_id),
            "name": gen.name,
            "location": gen.location,
            "model": gen.model,
            "manufacturer": "Perkins",
            "capacity_kva": gen.capacity_kva,
            "serial_number": gen.serial_number,
            "status": status,
            "health_score": health_score,
            "failure_risk": failure_risk,
            "running_hours": lr.running_hours if lr and lr.running_hours else round(gen.avg_daily_hours * 365),
            "device_token": gen.device_token,
            "is_active": gen.is_active,
            "created_at": gen.created_at,
        })
    return response


@router.post("/", response_model=GeneratorResponse)
async def create_generator(data: GeneratorCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    token = data.device_token or secrets.token_hex(16)
    gen = Generator(**data.dict(), device_token=token)
    db.add(gen)
    await db.commit()
    await db.refresh(gen)
    return gen


@router.get("/overview")
async def generators_overview(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """ملخص كل المولدات للشاشة الرئيسية"""
    result = await db.execute(select(Generator).where(Generator.is_active == True))
    generators = result.scalars().all()

    overview = []
    for gen in generators:
        pred = await get_latest_prediction(db, gen.generator_id)
        latest_reading = await db.execute(
            select(SensorReading)
            .where(SensorReading.generator_id == gen.generator_id)
            .order_by(desc(SensorReading.timestamp))
            .limit(1)
        )
        lr = latest_reading.scalar_one_or_none()
        # حساب نسبة الصحة
        risk_prob = pred["risk_probability"] if pred else None
        if risk_prob is not None:
            health_score = round(max(0, min(100, (1 - risk_prob) * 100)))
        else:
            health_score = 85 if lr else 50

        overview.append({
            "generator_id": str(gen.generator_id),
            "name": gen.name,
            "location": gen.location,
            "capacity_kva": gen.capacity_kva,
            "risk_class": pred["risk_class"] if pred else 0,
            "risk_probability": risk_prob if risk_prob is not None else 0.0,
            "health_score": health_score,
            "predicted_cause": pred["predicted_cause"] if pred else None,
            "recommended_action": pred["recommended_action"] if pred else None,
            "latest": {
                "coolant_temp": lr.coolant_temp if lr else None,
                "oil_pressure": lr.oil_pressure if lr else None,
                "fuel_level_pct": lr.fuel_level_pct if lr else None,
                "current_amp": lr.current_amp if lr else None,
                "vibration_rms": lr.vibration_rms if lr else None,
                "timestamp": lr.timestamp if lr else None,
            } if lr else None,
            "is_online": lr is not None,
        })
    return overview


@router.get("/{generator_id}/status")
async def get_generator_status(generator_id: uuid.UUID, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Generator).where(Generator.generator_id == generator_id))
    gen = result.scalar_one_or_none()
    if not gen:
        raise HTTPException(status_code=404, detail="المولد غير موجود")

    pred = await get_latest_prediction(db, generator_id)
    reading_result = await db.execute(
        select(SensorReading)
        .where(SensorReading.generator_id == generator_id)
        .order_by(desc(SensorReading.timestamp))
        .limit(1)
    )
    lr = reading_result.scalar_one_or_none()
    return {
        "generator_id": str(generator_id),
        "name": gen.name,
        "location": gen.location,
        "prediction": pred,
        "latest_reading": {c.name: getattr(lr, c.name) for c in lr.__table__.columns} if lr else None,
    }


@router.get("/{generator_id}/readings")
async def get_readings(generator_id: uuid.UUID, limit: int = 100, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(
        select(SensorReading)
        .where(SensorReading.generator_id == generator_id)
        .order_by(desc(SensorReading.timestamp))
        .limit(limit)
    )
    readings = result.scalars().all()
    return [{c.name: getattr(r, c.name) for c in r.__table__.columns} for r in readings]


@router.put("/{generator_id}", response_model=GeneratorResponse)
async def update_generator(generator_id: uuid.UUID, data: GeneratorUpdate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Generator).where(Generator.generator_id == generator_id))
    gen = result.scalar_one_or_none()
    if not gen:
        raise HTTPException(status_code=404, detail="المولد غير موجود")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(gen, field, value)
    await db.commit()
    await db.refresh(gen)
    return gen


@router.delete("/{generator_id}")
async def delete_generator(generator_id: uuid.UUID, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Generator).where(Generator.generator_id == generator_id))
    gen = result.scalar_one_or_none()
    if not gen:
        raise HTTPException(status_code=404, detail="المولد غير موجود")
    gen.is_active = False
    await db.commit()
    return {"message": "تم حذف المولد"}
