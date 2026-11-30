"""
Unified Predictor — محرك التنبؤ الموحد
يختار تلقائياً أفضل نموذج متاح:
  XGBoost / Random Forest (المرحلة 2) → Rule-Based (البديل الفوري Fail-Safe)
مع مهلة قصوى 3 ثوانٍ لاستجابة الذكاء الاصطناعي.
"""
import concurrent.futures
import os
from typing import Dict, List
from app.ai.models.rule_based import rule_predictor
from app.ai.models.random_forest import rf_predictor
from app.ai.models.feature_engineering import feature_engineer

ML_TIMEOUT_SECONDS = float(os.getenv("NABA_ML_TIMEOUT_SEC", "3.0"))
_EXECUTOR = concurrent.futures.ThreadPoolExecutor(max_workers=2)


class UnifiedPredictor:
    """
    المحرك الموحد:
    - يشغّل نموذج ML بمهلة زمنية لا تتجاوز 3 ثوانٍ.
    - إذا تأخر النموذج أو تعذّر → يفعّل قواعد العتبات الثابتة فوراً (Fail-Safe)
      مع إرجاع تنبيه واضح وزر إعادة المحاولة.
    """

    def _run_ml(self, reading: Dict, all_readings: List[Dict]) -> Dict:
        features = feature_engineer.extract(all_readings)
        return rf_predictor.predict(features, reading=reading)

    def predict(self, reading: Dict, history: List[Dict] = None) -> Dict:
        all_readings = [reading] + (history or [])
        fallback_reason = None

        if rf_predictor.is_loaded:
            future = _EXECUTOR.submit(self._run_ml, reading, all_readings)
            try:
                result = future.result(timeout=ML_TIMEOUT_SECONDS)
                if result.get("available"):
                    result["engine"] = "ml"
                    result["fallback_triggered"] = False
                    result["fallback_reason"] = None
                    result["retry_available"] = False
                    return result
                fallback_reason = "تعذّر الحصول على استجابة صالحة من نموذج التعلم الآلي"
            except concurrent.futures.TimeoutError:
                future.cancel()
                fallback_reason = f"تجاوز نموذج الذكاء الاصطناعي المهلة المحددة ({ML_TIMEOUT_SECONDS:.0f} ثوانٍ) — تم التبديل الفوري لقواعد العتبات الثابتة"
                print(f"[Predictor] {fallback_reason}")
            except Exception as e:
                fallback_reason = f"حدث خطأ في نموذج الذكاء الاصطناعي ({e}) — تم التبديل الفوري لقواعد العتبات الثابتة"
                print(f"[Predictor] {fallback_reason}")
        else:
            fallback_reason = "نموذج التعلم الآلي غير محمّل — يعمل النظام بوضع قواعد العتبات الثابتة"

        # البديل الفوري (Fail-Safe Rule-Based)
        result = rule_predictor.predict(reading)
        result["engine"] = "rule_based"
        result["fallback_triggered"] = True
        result["fallback_reason"] = fallback_reason
        result["retry_available"] = True

        try:
            features = feature_engineer.extract(all_readings)
            result["features"] = {
                "wear_index":   round(features.get("wear_index", 0), 3),
                "health_score": round(features.get("health_score", 1), 3),
                "vib_std_1h":   round(features.get("vib_std_1h", 0), 3),
            }
        except Exception:
            pass

        return result

    def get_model_info(self) -> Dict:
        """معلومات النموذج الحالي"""
        if rf_predictor.is_loaded:
            return {
                "active_model": rf_predictor.meta.get("model_type", "random_forest"),
                "version":      rf_predictor.meta.get("version", "?"),
                "trained_at":   rf_predictor.meta.get("trained_at", "?"),
                "f1_score":     rf_predictor.meta.get("cv_f1_mean", "?"),
                "n_features":   rf_predictor.meta.get("n_features", 0),
                "phase":        2,
            }
        return {
            "active_model": "rule_based",
            "version":      "rule_v1",
            "phase":        1,
            "note":         "يعمل بقواعد العتبات الثابتة (Fail-Safe)",
        }


# Instance عام يُستخدم في كل الخدمات
predictor = UnifiedPredictor()
