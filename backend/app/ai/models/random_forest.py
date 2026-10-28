"""
Random Forest + XGBoost Model — المرحلة الثانية
يعمل بعد تجمّع 500+ ساعة من البيانات
"""
import os
import json
import numpy as np
from typing import Dict, List, Optional, Tuple
from datetime import datetime
import joblib
from pathlib import Path

# المسار الذي يحفظ فيه النموذج
MODELS_DIR = Path(__file__).parent.parent / "saved_models"
RF_MODEL_PATH  = MODELS_DIR / "random_forest.pkl"
SCALER_PATH    = MODELS_DIR / "scaler.pkl"
META_PATH      = MODELS_DIR / "rf_meta.json"

# ترجمة SHAP features للعربية
FEATURE_ARABIC = {
    "coolant_temp":              "حرارة الرديتر",
    "oil_temp":                  "حرارة الزيت",
    "oil_pressure":              "ضغط الزيت",
    "vibration_rms":             "اهتزاز المحرك",
    "vibration_x":               "اهتزاز المحور X",
    "vibration_y":               "اهتزاز المحور Y",
    "vibration_z":               "اهتزاز المحور Z",
    "current_amp":               "شدة التيار",
    "voltage_v":                 "الجهد الكهربي",
    "fuel_level_pct":            "مستوى الوقود",
    "running_hours":             "ساعات التشغيل",
    "coolant_temp_rate":         "معدل ارتفاع حرارة الرديتر",
    "oil_temp_rate":             "معدل ارتفاع حرارة الزيت",
    "oil_pressure_rate":         "معدل تغير ضغط الزيت",
    "vibration_rate":            "معدل تغير الاهتزاز",
    "fuel_drain_rate":           "معدل استهلاك الوقود",
    "wear_index":                "مؤشر التآكل العام",
    "health_score":              "مؤشر الصحة",
    "electrical_stress":         "الإجهاد الكهربي",
    "vib_std_1h":                "تذبذب الاهتزاز (آخر ساعة)",
    "vib_peak_1h":               "ذروة الاهتزاز (آخر ساعة)",
    "vib_crest":                 "عامل القمة للاهتزاز",
    "fuel_consumption_1h":       "استهلاك الوقود (آخر ساعة)",
    "fuel_anomaly_ratio":        "معدل الاستهلاك الشاذ",
}

ACTION_BY_CAUSE = {
    "coolant_temp":        "افحص الرديتر، مستوى الماء، والتسريبات فوراً",
    "oil_pressure":        "افحص مستوى الزيت، فلتر الزيت، وضخة الزيت",
    "oil_temp":            "افحص جودة الزيت والمبرد واستبدل الزيت إذا لزم",
    "vibration_rms":       "افحص كراسي المحرك، توازن المجموعة الدوارة، والتثبيت",
    "fuel_level_pct":      "أضف وقوداً للخزان فوراً",
    "wear_index":          "جدول صيانة وقائية شاملة للمولد",
    "electrical_stress":   "افحص الأحمال الكهربية وسلامة الأسلاك",
    "fuel_drain_rate":     "افحص تسريبات الوقود وكفاءة المحرك",
}


class RandomForestPredictor:
    """
    نموذج Random Forest / XGBoost للمرحلة الثانية.
    يُستخدم بعد تجمّع بيانات كافية (500+ ساعة).
    يسقط تلقائياً إلى rule_based إذا لم يكن محملاً.
    """

    def __init__(self):
        self.model       = None
        self.scaler      = None
        self.feature_names: List[str] = []
        self.meta        = {}
        self.is_loaded   = False
        self._try_load()

    def _try_load(self):
        """تحميل النموذج إذا كان موجوداً"""
        try:
            if RF_MODEL_PATH.exists() and SCALER_PATH.exists():
                self.model   = joblib.load(RF_MODEL_PATH)
                self.scaler  = joblib.load(SCALER_PATH)
                if META_PATH.exists():
                    self.meta = json.loads(META_PATH.read_text(encoding="utf-8"))
                    self.feature_names = self.meta.get("feature_names", [])
                self.is_loaded = True
                print(f"[AI] نموذج Random Forest محمّل — الإصدار: {self.meta.get('version', '?')}")
        except Exception as e:
            print(f"[AI] فشل تحميل النموذج: {e}")
            self.is_loaded = False

    def predict(self, features: Dict[str, float]) -> Dict:
        """تنبؤ واحد من dict من الخصائص"""
        if not self.is_loaded:
            return {"available": False}

        try:
            X = self._features_to_vector(features)
            X_scaled = self.scaler.transform([X])

            probas = self.model.predict_proba(X_scaled)[0]
            risk_class = int(np.argmax(probas))
            risk_prob  = float(probas[risk_class])

            explanation = self._explain(features, X_scaled)

            return {
                "risk_class":          risk_class,
                "risk_probability":    round(risk_prob, 4),
                "predicted_cause":     explanation["cause_ar"],
                "recommended_action":  explanation["action"],
                "model_version":       self.meta.get("version", "rf_v1"),
                "model_type":          "random_forest",
                "confidence":          round(float(max(probas)), 4),
                "top_features":        explanation["top_features"],
                "probabilities":       {
                    "safe":    round(float(probas[0]), 4),
                    "warning": round(float(probas[1]), 4) if len(probas) > 1 else 0,
                    "danger":  round(float(probas[2]), 4) if len(probas) > 2 else 0,
                },
                "available": True,
            }
        except Exception as e:
            print(f"[AI-RF] خطأ في التنبؤ: {e}")
            return {"available": False}

    def _features_to_vector(self, features: Dict) -> List[float]:
        """تحويل dict الخصائص إلى vector مرتّب حسب feature_names"""
        return [float(features.get(name, 0)) for name in self.feature_names]

    def _explain(self, features: Dict, X_scaled) -> Dict:
        """تفسير النتيجة وإيجاد أهم الخصائص"""
        top_features = []

        # استخدام feature importances من النموذج
        if hasattr(self.model, "feature_importances_") and self.feature_names:
            importances = self.model.feature_importances_
            # نحسب مساهمة كل خاصية = أهميتها × قيمتها المعيارية
            contributions = []
            for i, name in enumerate(self.feature_names):
                val = float(features.get(name, 0))
                imp = float(importances[i]) if i < len(importances) else 0
                contributions.append((name, imp * abs(val)))

            contributions.sort(key=lambda x: x[1], reverse=True)
            top_features = [
                {
                    "feature": name,
                    "name_ar": FEATURE_ARABIC.get(name, name),
                    "importance": round(imp, 4),
                }
                for name, imp in contributions[:5]
            ]

        # العلة الرئيسية
        main_cause_key = top_features[0]["feature"] if top_features else ""
        # ابحث عن المفتاح الأساسي للحساس (coolant_temp من coolant_temp_rate مثلاً)
        sensor_key = main_cause_key.split("_rate")[0].split("_mean")[0].split("_std")[0]
        cause_ar = FEATURE_ARABIC.get(sensor_key, FEATURE_ARABIC.get(main_cause_key, "غير محدد"))

        # إذا كان أكثر من سبب
        if len(top_features) > 1:
            second_key = top_features[1]["feature"].split("_rate")[0].split("_mean")[0]
            second_ar  = FEATURE_ARABIC.get(second_key, "")
            if second_ar and second_ar != cause_ar:
                cause_ar += f" + {second_ar}"

        action = ACTION_BY_CAUSE.get(sensor_key, ACTION_BY_CAUSE.get(main_cause_key, "تواصل مع فني متخصص"))

        return {
            "cause_ar":    cause_ar or "لا توجد مشاكل مرصودة",
            "action":      action,
            "top_features": top_features,
        }

    def train(
        self,
        X_train: np.ndarray,
        y_train: np.ndarray,
        feature_names: List[str],
        model_type: str = "random_forest",
    ) -> Dict:
        """تدريب النموذج وحفظه"""
        from sklearn.ensemble import RandomForestClassifier
        from sklearn.preprocessing import StandardScaler
        from sklearn.metrics import classification_report, accuracy_score
        from sklearn.model_selection import cross_val_score

        print(f"[AI] بدء تدريب {model_type} على {len(X_train)} عينة...")

        # تحجيم البيانات
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X_train)

        # اختيار النموذج
        if model_type == "xgboost":
            try:
                from xgboost import XGBClassifier
                model = XGBClassifier(
                    n_estimators=200,
                    max_depth=6,
                    learning_rate=0.1,
                    subsample=0.8,
                    colsample_bytree=0.8,
                    use_label_encoder=False,
                    eval_metric="mlogloss",
                    random_state=42,
                    n_jobs=-1,
                )
            except ImportError:
                model_type = "random_forest"
                print("[AI] XGBoost غير متاح، التبديل إلى Random Forest")

        if model_type == "random_forest":
            model = RandomForestClassifier(
                n_estimators=300,
                max_depth=15,
                min_samples_split=5,
                min_samples_leaf=2,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1,
            )

        model.fit(X_scaled, y_train)

        # تقييم بـ cross-validation
        cv_scores = cross_val_score(model, X_scaled, y_train, cv=5, scoring="f1_weighted")

        # حفظ النموذج
        MODELS_DIR.mkdir(exist_ok=True)
        joblib.dump(model, RF_MODEL_PATH)
        joblib.dump(scaler, SCALER_PATH)

        version = datetime.now().strftime("rf_%Y%m%d_%H%M")
        meta = {
            "version":       version,
            "model_type":    model_type,
            "feature_names": feature_names,
            "n_features":    len(feature_names),
            "n_samples":     len(X_train),
            "cv_f1_mean":    float(cv_scores.mean()),
            "cv_f1_std":     float(cv_scores.std()),
            "trained_at":    datetime.now().isoformat(),
        }
        META_PATH.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

        # إعادة تحميل
        self.model = model
        self.scaler = scaler
        self.feature_names = feature_names
        self.meta = meta
        self.is_loaded = True

        print(f"[AI] تم التدريب ✓ — F1 Score: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")
        return meta


# Instance عام
rf_predictor = RandomForestPredictor()
