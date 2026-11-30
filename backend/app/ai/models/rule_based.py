"""
نموذج Rule-Based - المرحلة الاولى (والبديل الفوري Fail-Safe)
يعمل فورا بدون اي بيانات تدريب، ويدعم قاعدة التمييز عند الحمل العالي (>92%)
"""
from typing import Dict


class RuleBasedPredictor:
    """
    نموذج ذكاء اصطناعي مبني على قواعد عتبات ذكية.
    المرحلة 1: يعمل من اليوم الاول ويشكّل خطة البديل الفوري خلال < 5ms.
    """

    THRESHOLDS = {
        "coolant_temp_warning":   90.0,
        "coolant_temp_critical":  100.0,
        "oil_temp_warning":       120.0,
        "oil_temp_critical":      130.0,
        "oil_pressure_warning":   2.0,
        "oil_pressure_critical":  1.5,
        "vibration_rms_warning":  3.0,
        "vibration_rms_critical": 5.0,
        "fuel_pct_warning":       20.0,
        "fuel_pct_critical":      10.0,
        "load_pct_high":          92.0,
    }

    CAUSE_MAP = {
        "coolant_temp":  "ارتفاع حرارة الرديتر",
        "oil_pressure":  "هبوط ضغط الزيت",
        "oil_temp":      "ارتفاع حرارة الزيت",
        "vibration_rms": "اهتزاز غير طبيعي في المحرك",
        "fuel_level_pct":"انخفاض مستوى الوقود",
    }

    ACTION_MAP = {
        "coolant_temp":  "افحص الرديتر ومستوى سائل التبريد وخفّض الأحمال المتصلة فوراً",
        "oil_pressure":  "افحص مستوى الزيت وفلتر الزيت ومضخة الزيت",
        "oil_temp":      "افحص الزيت وجودته ومبرد الزيت",
        "vibration_rms": "افحص كراسي المحرك وتوازن المجموعة الدوارة",
        "fuel_level_pct":"أضف وقوداً إلى الخزان فوراً",
    }

    def predict(self, reading: dict) -> dict:
        score = 0
        triggered = []

        ct = float(reading.get("coolant_temp") or 0)
        ot = float(reading.get("oil_temp") or 0)
        op = float(reading.get("oil_pressure") or 10)
        vib = float(reading.get("vibration_rms") or 0)
        fuel = float(reading.get("fuel_level_pct") if reading.get("fuel_level_pct") is not None else 100)
        amp = float(reading.get("current_amp") or 0)
        load_pct = float(reading.get("load_pct") if reading.get("load_pct") is not None else min(120.0, (amp / 500.0) * 100.0))

        # قاعدة التمييز (Disambiguation Rule):
        # عند تزامن الحمل العالي (> 92%) مع ارتفاع الحرارة (>= 95°C)،
        # يكون السبب الجذري حرارياً (إجهاد التبريد بسبب الحمل) وليس نقص ضغط الزيت
        # ما لم ينخفض ضغط الزيت عن الحد الحرج القاطع (< 1.5 bar).
        high_load_thermal_disambiguation = (
            load_pct > self.THRESHOLDS["load_pct_high"] and ct >= 95.0
        )

        if ct >= self.THRESHOLDS["coolant_temp_critical"]:
            score += 3
            triggered.append(("coolant_temp", 4 if high_load_thermal_disambiguation else 3))
        elif ct >= self.THRESHOLDS["coolant_temp_warning"]:
            score += 2 if high_load_thermal_disambiguation else 1
            triggered.append(("coolant_temp", 3 if high_load_thermal_disambiguation else 1))

        if ot >= self.THRESHOLDS["oil_temp_critical"]:
            score += 3
            triggered.append(("oil_temp", 3))
        elif ot >= self.THRESHOLDS["oil_temp_warning"]:
            score += 1
            triggered.append(("oil_temp", 1))

        if op > 0 and op <= self.THRESHOLDS["oil_pressure_critical"]:
            score += 3
            triggered.append(("oil_pressure", 3))
        elif op > 0 and op <= self.THRESHOLDS["oil_pressure_warning"]:
            if not high_load_thermal_disambiguation:
                score += 1
                triggered.append(("oil_pressure", 1))

        if vib >= self.THRESHOLDS["vibration_rms_critical"]:
            score += 2
            triggered.append(("vibration_rms", 2))
        elif vib >= self.THRESHOLDS["vibration_rms_warning"]:
            score += 1
            triggered.append(("vibration_rms", 1))

        if fuel <= self.THRESHOLDS["fuel_pct_critical"]:
            score += 2
            triggered.append(("fuel_level_pct", 2))
        elif fuel <= self.THRESHOLDS["fuel_pct_warning"]:
            score += 1
            triggered.append(("fuel_level_pct", 1))

        triggered.sort(key=lambda x: x[1], reverse=True)
        top_factors = [t[0] for t in triggered[:2]]

        if score >= 5:
            risk_class = 2
            risk_prob = min(0.95, 0.70 + score * 0.02)
        elif score >= 2:
            risk_class = 1
            risk_prob = min(0.69, 0.35 + score * 0.08)
        else:
            risk_class = 0
            risk_prob = max(0.02, score * 0.05)

        if high_load_thermal_disambiguation and "coolant_temp" in top_factors:
            cause = f"ارتفاع حرارة الرديتر بسبب الحمل المرتفع ({load_pct:.0f}%)"
            if op > 0 and op <= self.THRESHOLDS["oil_pressure_critical"]:
                cause += " + هبوط حرج في ضغط الزيت"
            action = "خفّض الحمل الكهربائي (< 85%) وافحص نظام التبريد والرديتر فوراً"
            primary_sensor = "coolant_temp"
        else:
            cause = " + ".join([self.CAUSE_MAP.get(f, f) for f in top_factors])
            action = self.ACTION_MAP.get(top_factors[0], "تواصل مع فني متخصص") if top_factors else "المولد يعمل بشكل طبيعي"
            primary_sensor = top_factors[0] if top_factors else "normal"

        return {
            "risk_class": risk_class,
            "risk_probability": round(risk_prob, 4),
            "predicted_cause": cause or "لا توجد مشاكل مرصودة",
            "recommended_action": action,
            "primary_sensor": primary_sensor,
            "disambiguation_applied": high_load_thermal_disambiguation,
            "model_version": "rule_v1",
            "model_type": "rule_based",
            "confidence": 0.78,
            "triggered_factors": top_factors,
        }

    def update_thresholds(self, new_thresholds: dict):
        """تحديث العتبات من الخادم"""
        self.THRESHOLDS.update(new_thresholds)


# Instance عام
rule_predictor = RuleBasedPredictor()
