"""خدمة التنبيهات والاشعارات"""
import asyncio
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.alert import Alert
from app.models.generator import Generator
import uuid


ESCALATION_MINUTES = {1: 30, 2: 60, 3: 90}


def build_whatsapp_message(prediction: dict, generator_name: str, location: str) -> str:
    risk_emoji = "🔴" if prediction["risk_class"] == 2 else "⚠️"
    risk_text = "عطل حالي فوري" if prediction["risk_class"] == 2 else "خطر خلال 48 ساعة"
    prob_pct = int(prediction["risk_probability"] * 100)
    now = datetime.now().strftime("%Y/%m/%d %H:%M")

    return f"""{risk_emoji} تحذير نَبَأ (NABA) - نظام الصيانة التنبؤية الذكي لمولدات الديزل

المولد: {generator_name}
الموقع: {location}
الوقت: {now}

التقييم: {risk_text}
الاحتمال: {prob_pct}%
السبب المرجح: {prediction.get("predicted_cause", "غير محدد")}

الاجراء المقترح:
{prediction.get("recommended_action", "تواصل مع فني")}

الرجاء الاستجابة خلال 30 دقيقة"""


def build_sms_message(prediction: dict, generator_name: str) -> str:
    prob_pct = int(prediction["risk_probability"] * 100)
    return f"نَبَأ (NABA): تحذير مولد {generator_name} - احتمال عطل {prob_pct}% - {prediction.get('predicted_cause', '')}"


async def create_alert(
    db: AsyncSession,
    generator_id: uuid.UUID,
    prediction: dict,
    generator_name: str,
    location: str,
) -> Alert:
    severity_map = {0: "low", 1: "medium", 2: "critical"}
    severity = severity_map.get(prediction["risk_class"], "medium")

    alert = Alert(
        generator_id=generator_id,
        prediction_id=prediction.get("prediction_id"),
        severity=severity,
        title=f"تحذير - {generator_name}",
        message_ar=build_whatsapp_message(prediction, generator_name, location),
        sent_dashboard=True,
    )
    db.add(alert)
    await db.flush()
    return alert


async def schedule_escalation(alert_id: int, db_factory):
    """جدولة التصعيد التلقائي"""
    for level, minutes in ESCALATION_MINUTES.items():
        await asyncio.sleep(minutes * 60)
        async with db_factory() as db:
            from sqlalchemy import select
            result = await db.execute(select(Alert).where(Alert.alert_id == alert_id))
            alert = result.scalar_one_or_none()
            if alert and alert.acknowledged:
                return
            if alert:
                alert.escalated = True
                alert.escalated_at = datetime.utcnow()
                alert.escalation_level = level
                await db.commit()
                print(f"[ALERT] تصعيد مستوى {level} للتنبيه {alert_id}")
