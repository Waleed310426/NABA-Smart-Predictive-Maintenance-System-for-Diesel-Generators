"""
Unified Predictor — محرك التنبؤ الموحد
يختار تلقائياً أفضل نموذج متاح:
  RF/XGBoost (المرحلة 2) → Rule-Based (المرحلة 1)
"""
from typing import Dict, List
from app.ai.models.rule_based import rule_predictor
from app.ai.models.random_forest import rf_predictor
from app.ai.models.feature_engineering import feature_engineer


class UnifiedPredictor:
    """
    المحرك الموحد:
    - إذا كان نموذج ML محملاً → يستخدمه (أدق)
    - إذا لا → يرجع إلى Rule-Based (يعمل فوراً)
    """

    def predict(self, reading: Dict, history: List[Dict] = None) -> Dict:
        """
        تنبؤ موحد.
        reading: القراءة الحالية (raw).
        history: تاريخ القراءات للفيتشر إنجنيرنج (اختياري).
        """
        # دمج القراءة الحالية مع التاريخ
        all_readings = [reading] + (history or [])

        # محاولة استخدام ML أولاً
        if rf_predictor.is_loaded:
            try:
                features = feature_engineer.extract(all_readings)
                result = rf_predictor.predict(features)
                if result.get("available"):
                    result["engine"] = "ml"
                    return result
            except Exception as e:
                print(f"[Predictor] ML فشل، الرجوع لـ Rule-Based: {e}")

        # الرجوع إلى Rule-Based
        result = rule_predictor.predict(reading)
        result["engine"] = "rule_based"

        # إضافة الخصائص المشتقة حتى مع Rule-Based
        try:
            features = feature_engineer.extract(all_readings)
            result["features"] = {
                "wear_index":    round(features.get("wear_index", 0), 3),
                "health_score":  round(features.get("health_score", 1), 3),
                "vib_std_1h":    round(features.get("vib_std_1h", 0), 3),
            }
        except Exception:
            pass

        return result

    def get_model_info(self) -> Dict:
        """معلومات النموذج الحالي"""
        if rf_predictor.is_loaded:
            return {
                "active_model":  rf_predictor.meta.get("model_type", "random_forest"),
                "version":       rf_predictor.meta.get("version", "?"),
                "trained_at":    rf_predictor.meta.get("trained_at", "?"),
                "f1_score":      rf_predictor.meta.get("cv_f1_mean", "?"),
                "n_features":    rf_predictor.meta.get("n_features", 0),
                "phase":         2,
            }
        return {
            "active_model": "rule_based",
            "version":      "rule_v1",
            "phase":        1,
            "note":         "يعمل بقواعد عتبات - في انتظار تجمع البيانات للمرحلة 2",
        }


# Instance عام يُستخدم في كل الخدمات
predictor = UnifiedPredictor()
