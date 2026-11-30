"""
نَبَأ NABA — API التنبؤات الذكية + التحليل الفوري Vertical Slice
"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.generator import Generator
from app.models.prediction import Prediction
from app.models.sensor_reading import SensorReading
from app.models.spare_part import SparePart
from app.services.ai_service import get_latest_prediction
from app.ai.inference.predictor import predictor
from app.ai.models.random_forest import rf_predictor
from app.ai.models.feature_engineering import feature_engineer
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import time

router = APIRouter()


class AnalyzeRequest(BaseModel):
    generator_id:   Optional[str] = None
    coolant_temp:   float = Field(..., ge=0, le=180,  description="درجة حرارة المبرد (°C)")
    oil_pressure:   float = Field(..., ge=0, le=10,   description="ضغط الزيت (bar)")
    fuel_level_pct: float = Field(..., ge=0, le=100,  description="مستوى الوقود (%)")
    vibration_rms:  float = Field(..., ge=0, le=20,   description="الاهتزاز RMS (mm/s)")
    load_pct:       float = Field(65.0, ge=0, le=120, description="نسبة الحمل (%)")
    current_amp:    float = Field(250, ge=0, le=1000, description="شدة التيار (A)")
    voltage_v:      float = Field(230, ge=100, le=500, description="الجهد الكهربي (V)")
    frequency_hz:   float = Field(50,  ge=40, le=65,  description="التردد (Hz)")
    rpm:            float = Field(1500, ge=0, le=3000, description="السرعة (RPM)")
    oil_temp:       float = Field(80,  ge=0, le=180,  description="درجة حرارة الزيت (°C)")
    running_hours:  float = Field(1200, ge=0, le=100000, description="ساعات التشغيل")


RISK_LABELS = {
    0: {"ar": "تشغيل طبيعي وآمن",    "en": "Normal / Safe",      "color": "green",  "severity": "safe"},
    1: {"ar": "تحذير — صيانة وقائية", "en": "Warning / Watch",    "color": "orange", "severity": "warning"},
    2: {"ar": "حرج — خطر توقف وشيك", "en": "Critical / Danger",  "color": "red",    "severity": "critical"},
}

SPARE_PART_BY_SENSOR = {
    "coolant_temp":   {"code": "SP-001", "name_ar": "ترموستات وسير تبريد المولد",   "name_en": "Thermostat & Cooling Belt"},
    "oil_pressure":   {"code": "SP-002", "name_ar": "فلتر زيت رئيسي ومضخة ضغط",    "name_en": "Oil Filter & Pressure Pump"},
    "oil_temp":       {"code": "SP-002", "name_ar": "فلتر زيت وزيت تزييت 15W-40",    "name_en": "Oil Filter & 15W-40 Lubricant"},
    "vibration_rms":  {"code": "SP-004", "name_ar": "طقم كراسي محرك (Engine Mounts)", "name_en": "Engine Vibration Mount Kit"},
    "fuel_level_pct": {"code": "SP-005", "name_ar": "فلتر وقود ديزل وفحّاص خطوط",   "name_en": "Diesel Fuel Filter Kit"},
}

DEFAULT_CRITICAL_PART = {"code": "SP-003", "name_ar": "حزمة صيانة شاملة (فلاتر + زيوت + تبريد)", "name_en": "Full Preventive Maintenance Kit"}


@router.post("/analyze")
async def analyze_reading(
    req: AnalyzeRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """تحليل فوري بالذكاء الاصطناعي للقراءات المُدخلة (Vertical Slice)"""
    t_start = time.monotonic()

    reading = {
        "coolant_temp":   req.coolant_temp,
        "oil_pressure":   req.oil_pressure,
        "fuel_level_pct": req.fuel_level_pct,
        "vibration_rms":  req.vibration_rms,
        "load_pct":       req.load_pct,
        "current_amp":    req.current_amp,
        "voltage_v":      req.voltage_v,
        "frequency_hz":   req.frequency_hz,
        "rpm":            req.rpm,
        "oil_temp":       req.oil_temp,
        "running_hours":  req.running_hours,
        "vibration_x":    round(req.vibration_rms * 0.6, 2),
        "vibration_y":    round(req.vibration_rms * 0.5, 2),
        "vibration_z":    round(req.vibration_rms * 0.4, 2),
    }

    result = predictor.predict(reading)
    t_elapsed_ms = round((time.monotonic() - t_start) * 1000, 1)

    risk_class = int(result.get("risk_class", 0))
    risk_prob = float(result.get("risk_probability", 0.0))
    confidence = float(result.get("confidence", 0.85))
    engine_used = result.get("engine", "rule_based")

    label_info = RISK_LABELS.get(risk_class, RISK_LABELS[0])
    primary_sensor = result.get("primary_sensor", "")

    if risk_class == 0:
        spare_part = None
    elif risk_class == 2 and primary_sensor not in SPARE_PART_BY_SENSOR:
        spare_part = dict(DEFAULT_CRITICAL_PART)
    else:
        spare_part = dict(SPARE_PART_BY_SENSOR.get(primary_sensor, DEFAULT_CRITICAL_PART))

    # مطابقة حالة المخزون الفعلي لقطعة الغيار من قاعدة البيانات
    if spare_part:
        sp_res = await db.execute(
            select(SparePart).where(
                SparePart.part_number == spare_part["code"],
                SparePart.is_active == True,
            )
        )
        sp_row = sp_res.scalar_one_or_none()
        if sp_row is not None:
            qty = sp_row.quantity or 0
            min_qty = sp_row.min_quantity or 2
            status_val = "out_of_stock" if qty <= 0 else ("low" if qty <= min_qty else "available")
            spare_part.update({
                "part_id": str(sp_row.part_id),
                "stock_quantity": qty,
                "min_quantity": min_qty,
                "stock_status": status_val,
            })
        else:
            spare_part.update({
                "stock_quantity": None,
                "min_quantity": 2,
                "stock_status": "unknown",
            })

    features = feature_engineer.extract([reading])
    health_score = round(max(5.0, min(100.0, (1.0 - risk_prob) * 100)), 1)
    wear_index = round(features.get("wear_index", 0.0) * 100, 1)

    return {
        "risk_class":             risk_class,
        "risk_label_ar":          label_info["ar"],
        "risk_label_en":          label_info["en"],
        "risk_severity":          label_info["severity"],
        "risk_color":             label_info["color"],
        "risk_probability":       round(risk_prob, 4),
        "failure_risk_pct":       round(risk_prob * 100, 1),
        "confidence_pct":         round(confidence * 100, 1),

        "predicted_cause":        result.get("predicted_cause", "لا توجد مشاكل مرصودة"),
        "recommended_action":     result.get("recommended_action", "استمر في المراقبة الدورية"),
        "spare_part":             spare_part,
        "disambiguation_applied": bool(result.get("disambiguation_applied", False)),

        "model_type":             result.get("model_type", "rule_based"),
        "model_engine":           engine_used,
        "model_version":          result.get("model_version", "rule_v1"),
        "model_accuracy_pct":     round(float(rf_predictor.meta.get("test_accuracy", 0.0)) * 100, 1) if rf_predictor.is_loaded else None,
        "is_ai_model":            engine_used == "ml",
        "fallback_triggered":     bool(result.get("fallback_triggered", False)),
        "fallback_reason":        result.get("fallback_reason"),
        "retry_available":        bool(result.get("retry_available", False)),
        "response_time_ms":       t_elapsed_ms,

        "health_score":           health_score,
        "wear_index":             wear_index,
        "probabilities":          result.get("probabilities", {"safe": 1.0 - risk_prob, "warning": risk_prob * 0.5, "danger": risk_prob * 0.5}),
        "top_features":           result.get("top_features", []),
        "analyzed_at":            datetime.utcnow().isoformat(),
        "input_reading":          reading,
    }


@router.get("/model-status")
async def get_model_status(current_user: dict = Depends(get_current_user)):
    """حالة النموذج الحالي وإصداره ودقته"""
    info = predictor.get_model_info()
    meta = rf_predictor.meta if rf_predictor.is_loaded else {}
    return {
        **info,
        "test_accuracy": meta.get("test_accuracy"),
        "n_samples":     meta.get("n_samples"),
        "comparison":    meta.get("comparison"),
        "status":        "active",
        "naba_version":  "NABA v2.0.0",
    }


@router.get("/")
async def get_all_predictions(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """أحدث تنبؤ لكل المولدات"""
    result = await db.execute(select(Generator).where(Generator.is_active == True))
    generators = result.scalars().all()

    predictions = []
    for gen in generators:
        pred = await get_latest_prediction(db, gen.generator_id)

        lr_result = await db.execute(
            select(SensorReading)
            .where(SensorReading.generator_id == gen.generator_id)
            .order_by(desc(SensorReading.timestamp))
            .limit(1)
        )
        lr = lr_result.scalar_one_or_none()

        predictions.append({
            "generator_id":         str(gen.generator_id),
            "generator_name":       gen.name,
            "model":                gen.model,
            "location":             gen.location,
            "capacity_kva":         gen.capacity_kva,
            "is_online":            lr is not None,
            "risk_class":           pred["risk_class"] if pred else 0,
            "risk_probability":     pred["risk_probability"] if pred else 0.0,
            "health_score":         round((1 - pred["risk_probability"]) * 100) if pred else 100,
            "confidence":           round(float(pred.get("confidence", 0.95)) * 100) if pred and pred.get("confidence") else 95,
            "predicted_cause":      pred["predicted_cause"] if pred else None,
            "recommended_action":   pred["recommended_action"] if pred else None,
            "prediction_time":      pred.get("timestamp") if pred else None,
            "contributing_factors": [pred["predicted_cause"]] if pred and pred.get("predicted_cause") else [],
            "model_type":           pred.get("model_version", "rule_v1") if pred else "rule_v1",
            "latest_reading": {
                "coolant_temp":   lr.coolant_temp,
                "oil_pressure":   lr.oil_pressure,
                "fuel_level_pct": lr.fuel_level_pct,
                "vibration_rms":  lr.vibration_rms,
                "current_amp":    lr.current_amp,
                "timestamp":      lr.timestamp,
            } if lr else None,
        })

    return sorted(predictions, key=lambda x: x["risk_probability"], reverse=True)


@router.get("/history/{generator_id}")
async def get_prediction_history(
    generator_id: str,
    limit: int = 30,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """تاريخ التنبؤات لمولد معين"""
    result = await db.execute(
        select(Prediction)
        .where(Prediction.generator_id == generator_id)
        .order_by(desc(Prediction.timestamp))
        .limit(limit)
    )
    preds = result.scalars().all()
    return [{c.name: getattr(p, c.name) for c in p.__table__.columns} for p in preds]
