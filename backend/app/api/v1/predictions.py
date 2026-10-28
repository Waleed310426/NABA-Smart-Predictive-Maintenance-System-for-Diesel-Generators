"""API التنبؤات الذكية"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.generator import Generator
from app.models.prediction import Prediction
from app.models.sensor_reading import SensorReading
from app.services.ai_service import get_latest_prediction
from typing import List

router = APIRouter()


@router.get("/")
async def get_all_predictions(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """أحدث تنبؤ لكل المولدات"""
    result = await db.execute(select(Generator).where(Generator.is_active == True))
    generators = result.scalars().all()

    predictions = []
    for gen in generators:
        pred = await get_latest_prediction(db, gen.generator_id)

        # أحدث قراءة
        lr_result = await db.execute(
            select(SensorReading)
            .where(SensorReading.generator_id == gen.generator_id)
            .order_by(desc(SensorReading.timestamp))
            .limit(1)
        )
        lr = lr_result.scalar_one_or_none()

        predictions.append({
            "generator_id": str(gen.generator_id),
            "generator_name": gen.name,
            "location": gen.location,
            "capacity_kva": gen.capacity_kva,
            "is_online": lr is not None,
            "risk_class": pred["risk_class"] if pred else 0,
            "risk_probability": pred["risk_probability"] if pred else 0.0,
            "health_score": pred.get("health_score", 100) if pred else 100,
            "predicted_cause": pred["predicted_cause"] if pred else None,
            "recommended_action": pred["recommended_action"] if pred else None,
            "prediction_time": pred.get("prediction_time") if pred else None,
            "contributing_factors": pred.get("contributing_factors", []) if pred else [],
            "latest_reading": {
                "coolant_temp": lr.coolant_temp,
                "oil_pressure": lr.oil_pressure,
                "fuel_level_pct": lr.fuel_level_pct,
                "vibration_rms": lr.vibration_rms,
                "current_amp": lr.current_amp,
                "timestamp": lr.timestamp,
            } if lr else None,
        })

    return sorted(predictions, key=lambda x: x["risk_probability"], reverse=True)


@router.get("/history/{generator_id}")
async def get_prediction_history(generator_id: str, limit: int = 30, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """تاريخ التنبؤات لمولد معين"""
    result = await db.execute(
        select(Prediction)
        .where(Prediction.generator_id == generator_id)
        .order_by(desc(Prediction.prediction_time))
        .limit(limit)
    )
    preds = result.scalars().all()
    return [{c.name: getattr(p, c.name) for c in p.__table__.columns} for p in preds]
