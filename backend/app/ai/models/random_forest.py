"""
Random Forest + XGBoost Model — المرحلة الثانية
يدعم التصنيف متعدد الفئات (0: آمن, 1: تحذير, 2: خطر حرج)
مع تفسير ذكي للأسباب والتوصيات باللغة العربية
"""
import json
import numpy as np
from typing import Dict, List, Optional
from datetime import datetime
import joblib
from pathlib import Path

# المسار الذي يحفظ فيه النموذج
MODELS_DIR = Path(__file__).parent.parent / "saved_models"
RF_MODEL_PATH = MODELS_DIR / "random_forest.pkl"
SCALER_PATH   = MODELS_DIR / "scaler.pkl"
META_PATH     = MODELS_DIR / "rf_meta.json"

# ترجمة الخصائص للعربية
FEATURE_ARABIC = {
    "coolant_temp":              "ارتفاع حرارة الرديتر (المبرد)",
    "oil_temp":                  "ارتفاع حرارة الزيت",
    "oil_pressure":              "هبوط ضغط الزيت",
    "vibration_rms":             "اهتزاز غير طبيعي في المحرك",
    "vibration_x":               "اهتزاز المحور X",
    "vibration_y":               "اهتزاز المحور Y",
    "vibration_z":               "اهتزاز المحور Z",
    "current_amp":               "ارتفاع الحمل الكهربائي (شدة التيار)",
    "voltage_v":                 "تذبذب الجهد الكهربي",
    "fuel_level_pct":            "انخفاض مستوى الوقود",
    "running_hours":             "تجاوز ساعات التشغيل القياسية",
    "coolant_temp_rate":         "تسارع ارتفاع حرارة الرديتر",
    "oil_temp_rate":             "تسارع ارتفاع حرارة الزيت",
    "oil_pressure_rate":         "تسارع هبوط ضغط الزيت",
    "vibration_rate":            "تصاعد الاهتزاز",
    "fuel_drain_rate":           "استهلاك غير طبيعي للوقود",
    "wear_index":                "ارتفاع مؤشر التآكل العام",
    "health_score":              "تراجع مؤشر الصحة",
    "electrical_stress":         "الإجهاد الكهربي",
    "vib_std_1h":                "تذبذب الاهتزاز (آخر ساعة)",
    "vib_peak_1h":               "ذروة الاهتزاز (آخر ساعة)",
    "vib_crest":                 "عامل القمة للاهتزاز",
    "fuel_consumption_1h":       "استهلاك الوقود (آخر ساعة)",
    "fuel_anomaly_ratio":        "معدل الاستهلاك الشاذ",
}

ACTION_BY_CAUSE = {
    "coolant_temp":      "افحص الرديتر، مستوى سائل التبريد، والمروحة فوراً لمنع تلف رأس المحرك",
    "oil_pressure":      "افحص مستوى الزيت، فلتر الزيت، ومضخة الزيت قبل استمرار التشغيل",
    "oil_temp":          "افحص جودة الزيت ومبرد الزيت واستبدله إذا لزم",
    "vibration_rms":     "افحص كراسي المحرك (Engine Mounts)، توازن العمود الدوار، والتثبيت",
    "fuel_level_pct":    "أضف وقود الديزل للخزان وتأكد من عدم وجود تسريب",
    "current_amp":       "خفّف الأحمال الكهربائية المتصلة وافحص القواطع والأسلاك",
    "voltage_v":         "افحص منظم الجهد (AVR) وتوصيلات المولد الكهربائي",
    "wear_index":        "جدوِل صيانة وقائية شاملة واستبدال الفلاتر والزيوت",
    "electrical_stress": "افحص الأحمال الكهربية وسلامة الأسلاك ومنظم الجهد",
    "fuel_drain_rate":   "افحص خطوط الوقود والحاقنات للتأكد من عدم وجود تسريب",
}


class RandomForestPredictor:
    """
    نموذج Random Forest / XGBoost للمرحلة الثانية.
    يسقط تلقائياً إلى rule_based إذا لم يكن محملاً.
    """

    def __init__(self):
        self.model = None
        self.scaler = None
        self.feature_names: List[str] = []
        self.meta = {}
        self.is_loaded = False
        self._try_load()

    def _try_load(self):
        """تحميل النموذج إذا كان موجوداً"""
        try:
            if RF_MODEL_PATH.exists() and SCALER_PATH.exists():
                self.model = joblib.load(RF_MODEL_PATH)
                self.scaler = joblib.load(SCALER_PATH)
                if META_PATH.exists():
                    self.meta = json.loads(META_PATH.read_text(encoding="utf-8"))
                    self.feature_names = self.meta.get("feature_names", [])
                self.is_loaded = True
                mtype = self.meta.get("model_type", "random_forest")
                print(f"[AI] نموذج {mtype} محمّل — الإصدار: {self.meta.get('version', '?')}")
        except Exception as e:
            print(f"[AI] فشل تحميل النموذج: {e}")
            self.is_loaded = False

    def predict(self, features: Dict[str, float], reading: Optional[Dict] = None) -> Dict:
        """تنبؤ واحد من dict الخصائص مع تطبيق قاعدة التمييز عند الحمل العالي"""
        if not self.is_loaded:
            return {"available": False}

        try:
            X = self._features_to_vector(features)
            X_scaled = self.scaler.transform([X])

            probas = self.model.predict_proba(X_scaled)[0]
            risk_class = int(np.argmax(probas))
            confidence = float(np.max(probas))

            # risk_probability = احتمالية العطل/الخطر (1 - احتمالية الوضع الآمن)
            p_safe = float(probas[0]) if len(probas) > 0 else 0.0
            p_warn = float(probas[1]) if len(probas) > 1 else 0.0
            p_crit = float(probas[2]) if len(probas) > 2 else 0.0
            failure_risk = max(0.01, min(0.99, 1.0 - p_safe))

            # قاعدة التمييز (Disambiguation Rule): حمل > 92% + حرارة مرتفعة >= 95°C
            raw = reading or {}
            amp = float(raw.get("current_amp", features.get("current_amp", 0)) or 0)
            load_pct = float(raw.get("load_pct") if raw.get("load_pct") is not None else min(120.0, (amp / 500.0) * 100.0))
            ct = float(raw.get("coolant_temp", features.get("coolant_temp", 80)) or 80)
            op = float(raw.get("oil_pressure", features.get("oil_pressure", 4.0)) or 4.0)
            high_load_thermal = load_pct > 92.0 and ct >= 95.0

            if high_load_thermal and risk_class == 0:
                risk_class = 2 if ct >= 102.0 else 1
                failure_risk = max(failure_risk, 0.72 if risk_class == 1 else 0.90)

            explanation = self._explain(
                features, X_scaled[0], risk_class,
                high_load_thermal=high_load_thermal, load_pct=load_pct, oil_pressure=op
            )

            return {
                "risk_class":             risk_class,
                "risk_probability":       round(failure_risk, 4),
                "predicted_cause":        explanation["cause_ar"],
                "recommended_action":     explanation["action"],
                "primary_sensor":         explanation["primary_sensor"],
                "disambiguation_applied": high_load_thermal,
                "model_version":          str(self.meta.get("version", "naba_ml_v2.0"))[:20],
                "model_type":             self.meta.get("model_type", "random_forest"),
                "confidence":             round(confidence, 4),
                "top_features":           explanation["top_features"],
                "probabilities": {
                    "safe":    round(p_safe, 4),
                    "warning": round(p_warn, 4),
                    "danger":  round(p_crit, 4),
                },
                "available": True,
            }
        except Exception as e:
            print(f"[AI-ML] خطأ في التنبؤ: {e}")
            return {"available": False}

    def _features_to_vector(self, features: Dict) -> List[float]:
        """تحويل dict الخصائص إلى vector مرتّب حسب feature_names"""
        return [float(features.get(name, 0.0)) for name in self.feature_names]

    def _detect_sensor_anomalies(self, features: Dict[str, float]) -> List[tuple]:
        """تقييم الانحراف الفيزيائي الفعلي لأهم الحساسات لترتيب الأسباب بدقة"""
        anomalies = []

        ct = float(features.get("coolant_temp", 80))
        if ct >= 92:
            anomalies.append(("coolant_temp", (ct - 85.0) / 15.0))

        op = float(features.get("oil_pressure", 4.0))
        if op <= 2.6:
            anomalies.append(("oil_pressure", (3.5 - op) / 1.2))

        ot = float(features.get("oil_temp", 80))
        if ot >= 96:
            anomalies.append(("oil_temp", (ot - 88.0) / 15.0))

        vib = float(features.get("vibration_rms", 1.0))
        if vib >= 2.0:
            anomalies.append(("vibration_rms", (vib - 1.4) / 1.2))

        fuel = float(features.get("fuel_level_pct", 70))
        if fuel <= 25:
            anomalies.append(("fuel_level_pct", (30.0 - fuel) / 12.0))

        amp = float(features.get("current_amp", 250))
        if amp >= 380:
            anomalies.append(("current_amp", (amp - 340.0) / 80.0))

        volt = float(features.get("voltage_v", 230))
        if volt > 0 and (volt <= 212 or volt >= 248):
            anomalies.append(("voltage_v", abs(230.0 - volt) / 12.0))

        anomalies.sort(key=lambda x: x[1], reverse=True)
        return anomalies

    def _explain(
        self,
        features: Dict,
        x_scaled_row: np.ndarray,
        risk_class: int,
        high_load_thermal: bool = False,
        load_pct: float = 0.0,
        oil_pressure: float = 4.0,
    ) -> Dict:
        """تفسير النتيجة باستخدام الأهمية المعيارية للخصائص والانحراف الفعلي مع قاعدة التمييز"""
        top_features = []

        if hasattr(self.model, "feature_importances_") and self.feature_names:
            importances = self.model.feature_importances_
            contributions = []
            for i, name in enumerate(self.feature_names):
                imp = float(importances[i]) if i < len(importances) else 0.0
                z = abs(float(x_scaled_row[i])) if i < len(x_scaled_row) else 0.0
                contributions.append((name, imp * (1.0 + min(z, 4.0))))

            contributions.sort(key=lambda x: x[1], reverse=True)
            top_features = [
                {
                    "feature": name,
                    "name_ar": FEATURE_ARABIC.get(name, name),
                    "importance": round(score, 4),
                }
                for name, score in contributions[:5]
            ]

        if risk_class == 0:
            return {
                "cause_ar": "لا توجد مشاكل مرصودة — المولد يعمل ضمن النطاق الطبيعي الآمن",
                "action": "المولد يعمل بكفاءة ممتازة. استمر في المراقبة الدورية والوقائية.",
                "primary_sensor": "normal",
                "top_features": top_features,
            }

        # تطبيق قاعدة التمييز عند تزامن الحمل العالي (> 92%) مع ارتفاع الحرارة
        if high_load_thermal:
            cause_ar = f"ارتفاع حرارة الرديتر (المبرد) نتيجة الحمل العالي ({load_pct:.0f}%)"
            if 0 < oil_pressure < 1.5:
                cause_ar += " + هبوط حرج في ضغط الزيت"
            action = "خفّف الأحمال الكهربائية (< 85%) وافحص الرديتر ومستوى سائل التبريد فوراً"
            if risk_class == 2:
                action = f"إجراء عاجل: {action}"
            return {
                "cause_ar": cause_ar,
                "action": action,
                "primary_sensor": "coolant_temp",
                "top_features": top_features,
            }

        anomalies = self._detect_sensor_anomalies(features)
        if anomalies:
            primary_key = anomalies[0][0]
            cause_parts = [FEATURE_ARABIC[k] for k, _ in anomalies[:2] if k in FEATURE_ARABIC]
            cause_ar = " + ".join(cause_parts) if cause_parts else FEATURE_ARABIC.get(primary_key, "خلل تشغيلي")
            action = ACTION_BY_CAUSE.get(primary_key, "افحص المولد فوراً وتواصل مع مهندس الصيانة")
            if risk_class == 2:
                action = f"إجراء عاجل: {action}"
            return {
                "cause_ar": cause_ar,
                "action": action,
                "primary_sensor": primary_key,
                "top_features": top_features,
            }

        main_cause_key = top_features[0]["feature"] if top_features else "wear_index"
        sensor_key = main_cause_key.split("_rate")[0].split("_mean")[0].split("_std")[0].split("_max")[0].split("_min")[0]
        cause_ar = FEATURE_ARABIC.get(sensor_key, FEATURE_ARABIC.get(main_cause_key, "مؤشر تآكل مرتفع"))
        action = ACTION_BY_CAUSE.get(sensor_key, "افحص المولد وجدوِل صيانة وقائية")

        return {
            "cause_ar": cause_ar,
            "action": action,
            "primary_sensor": sensor_key,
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
        from sklearn.model_selection import cross_val_score

        print(f"[AI] بدء تدريب {model_type} على {len(X_train)} عينة...")

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X_train)

        if model_type == "xgboost":
            try:
                from xgboost import XGBClassifier
                model = XGBClassifier(
                    n_estimators=200,
                    max_depth=6,
                    learning_rate=0.08,
                    subsample=0.85,
                    colsample_bytree=0.85,
                    eval_metric="mlogloss",
                    random_state=42,
                    n_jobs=-1,
                )
            except ImportError:
                model_type = "random_forest"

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
        cv_scores = cross_val_score(model, X_scaled, y_train, cv=5, scoring="f1_weighted")

        MODELS_DIR.mkdir(exist_ok=True)
        joblib.dump(model, RF_MODEL_PATH)
        joblib.dump(scaler, SCALER_PATH)

        version = "naba_ml_v2.0"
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

        self.model = model
        self.scaler = scaler
        self.feature_names = feature_names
        self.meta = meta
        self.is_loaded = True

        print(f"[AI] تم التدريب ✓ — F1 Score: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")
        return meta


# Instance عام
rf_predictor = RandomForestPredictor()
