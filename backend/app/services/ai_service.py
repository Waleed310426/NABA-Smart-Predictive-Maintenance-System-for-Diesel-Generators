"""خدمة الذكاء الاصطناعي - تحليل كل قراءة"""
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.ai.inference.predictor import predictor
from app.models.prediction import Prediction
from app.models.sensor_reading import SensorReading
import uuid


async def analyze_reading(db: AsyncSession, reading_data: dict, generator_id: uuid.UUID) -> dict:
    """
    تحليل قراءة جديدة وحفظ التنبؤ
    """
    result = predictor.predict(reading_data)

    prediction = Prediction(
        generator_id=generator_id,
        risk_class=result["risk_class"],
        risk_probability=result["risk_probability"],
        predicted_cause=result.get("predicted_cause"),
        recommended_action=result.get("recommended_action"),
        feature_snapshot=reading_data,
        model_version=result.get("model_version", "rule_v1"),
        model_type=result.get("model_type", "rule_based"),
        confidence=result.get("confidence"),
    )
    db.add(prediction)
    await db.flush()

    return {**result, "prediction_id": prediction.prediction_id}


async def get_latest_prediction(db: AsyncSession, generator_id: uuid.UUID) -> dict | None:
    result = await db.execute(
        select(Prediction)
        .where(Prediction.generator_id == generator_id)
        .order_by(desc(Prediction.timestamp))
        .limit(1)
    )
    pred = result.scalar_one_or_none()
    if not pred:
        return None
    return {
        "risk_class": pred.risk_class,
        "risk_probability": pred.risk_probability,
        "predicted_cause": pred.predicted_cause,
        "recommended_action": pred.recommended_action,
        "model_version": pred.model_version,
        "timestamp": pred.timestamp,
    }
