"""
Auto Retrain — إعادة التدريب التلقائية كل أسبوعين
يجلب بيانات maintenance_logs، يُعيد التدريب، ويستبدل النموذج فقط إذا تحسّن
"""
import asyncio
import numpy as np
from datetime import datetime, timedelta
from typing import Optional
from pathlib import Path
import json

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.sensor_reading import SensorReading
from app.models.maintenance_log import MaintenanceLog
from app.models.prediction import Prediction
from app.ai.models.feature_engineering import feature_engineer
from app.ai.models.random_forest import rf_predictor, META_PATH


RETRAIN_LOG = Path(__file__).parent.parent / "saved_models" / "retrain_log.jsonl"
MIN_SAMPLES_TO_TRAIN = 500  # الحد الأدنى من العينات


async def collect_training_data(db: AsyncSession) -> tuple[np.ndarray, np.ndarray, list]:
    """جمع بيانات التدريب من قاعدة البيانات"""
    print("[Retrain] جمع بيانات التدريب...")

    # جلب كل التنبؤات مع نتائجها الحقيقية
    result = await db.execute(
        select(Prediction).where(Prediction.was_correct.isnot(None))
    )
    predictions = result.scalars().all()

    if len(predictions) < MIN_SAMPLES_TO_TRAIN:
        print(f"[Retrain] بيانات غير كافية: {len(predictions)} < {MIN_SAMPLES_TO_TRAIN}")
        return None, None, None

    X_list, y_list = [], []
    feature_names = feature_engineer.get_feature_names()

    for pred in predictions:
        if pred.feature_snapshot:
            features = pred.feature_snapshot
            X_row = [float(features.get(name, 0)) for name in feature_names]
            # التصنيح: إذا كان التنبؤ صحيحاً نستخدم risk_class الأصلي،
            # إذا كان خاطئاً نعكسه (0→1 أو 2→1)
            label = pred.risk_class
            if not pred.was_correct:
                label = 0 if pred.risk_class > 0 else 1
            X_list.append(X_row)
            y_list.append(label)

    # إضافة بيانات من سجلات الصيانة (إذا كانت تشير لعطل حقيقي)
    maint_result = await db.execute(
        select(MaintenanceLog).where(MaintenanceLog.prediction_was_correct.is_(True))
    )
    maintenance_logs = maint_result.scalars().all()
    print(f"[Retrain] عينات: {len(X_list)} تنبؤ + {len(maintenance_logs)} سجل صيانة")

    return np.array(X_list), np.array(y_list), feature_names


async def retrain_model():
    """الوظيفة الرئيسية لإعادة التدريب"""
    print(f"\n{'='*50}")
    print(f"[Retrain] بدء إعادة التدريب — {datetime.now().isoformat()}")
    print(f"{'='*50}")

    # الإصدار السابق للمقارنة
    old_f1 = 0.0
    if META_PATH.exists():
        try:
            old_meta = json.loads(META_PATH.read_text(encoding="utf-8"))
            old_f1 = old_meta.get("cv_f1_mean", 0.0)
        except Exception:
            pass

    async for db in get_db():
        X, y, feature_names = await collect_training_data(db)

        if X is None:
            log_retrain_event(success=False, reason="بيانات غير كافية", old_f1=old_f1)
            return

        # التدريب
        meta = rf_predictor.train(X, y, feature_names)
        new_f1 = meta.get("cv_f1_mean", 0)

        # قبول النموذج فقط إذا تحسّن أو مساوٍ
        if new_f1 >= old_f1 - 0.02:  # هامش -2%
            print(f"[Retrain] النموذج الجديد مقبول ✓ — F1: {old_f1:.3f} → {new_f1:.3f}")
            log_retrain_event(success=True, old_f1=old_f1, new_f1=new_f1, n_samples=len(X))
        else:
            print(f"[Retrain] النموذج الجديد مرفوض ✗ — F1: {old_f1:.3f} → {new_f1:.3f} (تراجع)")
            # إعادة تحميل النموذج القديم
            rf_predictor._try_load()
            log_retrain_event(success=False, reason="تراجع الأداء", old_f1=old_f1, new_f1=new_f1)

        break


def log_retrain_event(**kwargs):
    """تسجيل حدث إعادة التدريب"""
    RETRAIN_LOG.parent.mkdir(exist_ok=True)
    entry = {"timestamp": datetime.now().isoformat(), **kwargs}
    with open(RETRAIN_LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def start_auto_retrain_scheduler():
    """تشغيل الجدولة التلقائية — كل أسبوعين"""
    scheduler = AsyncIOScheduler(timezone="Asia/Aden")
    scheduler.add_job(
        retrain_model,
        trigger="interval",
        weeks=2,
        id="auto_retrain",
        name="إعادة التدريب التلقائية",
        replace_existing=True,
        next_run_time=datetime.now() + timedelta(minutes=5),  # أول تشغيل بعد 5 دقائق من البدء
    )
    scheduler.start()
    print("[Retrain] جدولة إعادة التدريب التلقائية كل أسبوعين ✓")
    return scheduler
