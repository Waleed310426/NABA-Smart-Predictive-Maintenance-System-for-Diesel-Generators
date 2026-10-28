"""
Feature Engineering — استخراج الخصائص المشتقة
تحوّل القراءات الخام إلى ميزات قابلة للتعلم
"""
import numpy as np
from typing import List, Dict, Optional
from datetime import datetime


class FeatureEngineer:
    """
    يحسب الميزات المشتقة من تاريخ القراءات.
    المدخل: قائمة من القراءات الخام (الأحدث أولاً).
    المخرج: dict من الخصائص جاهزة للنموذج.
    """

    SENSOR_COLS = [
        "coolant_temp", "oil_temp", "oil_pressure",
        "vibration_x", "vibration_y", "vibration_z", "vibration_rms",
        "current_amp", "voltage_v", "fuel_level_pct", "running_hours",
    ]

    # نوافذ زمنية للإحصائيات المتحركة (عدد القراءات - كل قراءة 10 ثوانٍ)
    WINDOWS = {
        "1m": 6,    # دقيقة واحدة
        "5m": 30,   # 5 دقائق
        "30m": 180, # 30 دقيقة
        "1h": 360,  # ساعة
    }

    def extract(self, readings: List[Dict]) -> Dict[str, float]:
        """
        استخراج كل الخصائص من قائمة قراءات.
        readings: الأحدث أولاً (index 0 = الآن).
        """
        if not readings:
            return {}

        latest = readings[0]
        features = {}

        # 1. القيم اللحظية المباشرة
        for col in self.SENSOR_COLS:
            features[col] = float(latest.get(col) or 0)

        # 2. معدل التغيير (Rate of Change) لأهم الحساسات
        features.update(self._compute_rates(readings))

        # 3. إحصائيات متحركة (mean + std)
        features.update(self._compute_rolling_stats(readings))

        # 4. مؤشرات مركّبة
        features.update(self._compute_composite_indices(features))

        # 5. تحليل الاهتزاز
        features.update(self._analyze_vibration(readings))

        # 6. انحراف استهلاك الوقود
        features.update(self._fuel_consumption_analysis(readings))

        return features

    def _compute_rates(self, readings: List[Dict]) -> Dict[str, float]:
        """معدل التغيير خلال آخر 30 دقيقة (180 قراءة)"""
        result = {}
        window = min(180, len(readings))
        if window < 2:
            return {"coolant_temp_rate": 0.0, "oil_temp_rate": 0.0,
                    "oil_pressure_rate": 0.0, "vibration_rate": 0.0}

        recent = readings[:window]
        oldest = readings[window - 1]
        newest = readings[0]

        # ΔT/Δt بالدرجة/دقيقة
        time_delta_min = window * (10 / 60)  # كل قراءة 10 ثوانٍ

        def rate(key):
            n = float(newest.get(key) or 0)
            o = float(oldest.get(key) or 0)
            return (n - o) / max(time_delta_min, 0.1)

        result["coolant_temp_rate"]  = rate("coolant_temp")
        result["oil_temp_rate"]      = rate("oil_temp")
        result["oil_pressure_rate"]  = rate("oil_pressure")
        result["vibration_rate"]     = rate("vibration_rms")
        result["fuel_drain_rate"]    = -rate("fuel_level_pct")  # موجب = استهلاك

        return result

    def _compute_rolling_stats(self, readings: List[Dict]) -> Dict[str, float]:
        """الإحصائيات المتحركة لكل نافذة زمنية"""
        result = {}
        key_sensors = ["coolant_temp", "oil_temp", "oil_pressure", "vibration_rms", "fuel_level_pct"]

        for win_name, win_size in self.WINDOWS.items():
            window = readings[:min(win_size, len(readings))]
            for sensor in key_sensors:
                vals = [float(r.get(sensor) or 0) for r in window]
                if vals:
                    result[f"{sensor}_mean_{win_name}"] = float(np.mean(vals))
                    result[f"{sensor}_std_{win_name}"]  = float(np.std(vals))
                    result[f"{sensor}_max_{win_name}"]  = float(np.max(vals))
                    result[f"{sensor}_min_{win_name}"]  = float(np.min(vals))

        return result

    def _compute_composite_indices(self, features: Dict) -> Dict[str, float]:
        """المؤشرات المركّبة — تجمع عدة حساسات في مؤشر واحد"""
        result = {}

        # مؤشر التآكل الحراري: 0.4×حرارة + 0.3×ضغط_زيت_معكوس + 0.3×اهتزاز
        ct_norm  = min(features.get("coolant_temp", 0) / 100.0, 1.0)
        op_norm  = max(1.0 - features.get("oil_pressure", 4) / 4.0, 0.0)
        vib_norm = min(features.get("vibration_rms", 0) / 5.0, 1.0)
        result["wear_index"] = 0.4 * ct_norm + 0.3 * op_norm + 0.3 * vib_norm

        # مؤشر الإجهاد الكهربي
        v = features.get("voltage_v", 220)
        a = features.get("current_amp", 0)
        result["electrical_stress"] = min((a / max(v, 1)) * 10, 1.0)

        # مؤشر الصحة العام (0=خطر, 1=ممتاز)
        result["health_score"] = max(0.0, 1.0 - result["wear_index"])

        # ساعات التشغيل المنذرة (كلما زادت كلما احتاج صيانة)
        rh = features.get("running_hours", 0)
        result["hours_since_service_risk"] = min(rh / 500.0, 1.0)  # 500 ساعة = خطر عالي

        return result

    def _analyze_vibration(self, readings: List[Dict]) -> Dict[str, float]:
        """تحليل الاهتزاز: الانحراف المعياري والقمة"""
        result = {}
        window = readings[:min(360, len(readings))]  # آخر ساعة

        vib_vals = [float(r.get("vibration_rms") or 0) for r in window]
        x_vals   = [float(r.get("vibration_x") or 0) for r in window]
        y_vals   = [float(r.get("vibration_y") or 0) for r in window]
        z_vals   = [float(r.get("vibration_z") or 0) for r in window]

        if vib_vals:
            result["vib_std_1h"]    = float(np.std(vib_vals))
            result["vib_peak_1h"]   = float(np.max(vib_vals))
            result["vib_crest"]     = float(np.max(vib_vals) / max(np.mean(vib_vals), 0.01))
            result["vib_rms_trend"] = float(np.polyfit(range(len(vib_vals)), vib_vals, 1)[0] if len(vib_vals) > 2 else 0)

        if x_vals and y_vals and z_vals:
            # محور الاهتزاز السائد
            result["vib_x_dominance"] = float(np.mean(np.abs(x_vals)))
            result["vib_y_dominance"] = float(np.mean(np.abs(y_vals)))
            result["vib_z_dominance"] = float(np.mean(np.abs(z_vals)))

        return result

    def _fuel_consumption_analysis(self, readings: List[Dict]) -> Dict[str, float]:
        """تحليل استهلاك الوقود مقارنة بالمعدل التاريخي"""
        result = {}

        # استهلاك الساعة الأخيرة
        window_1h = readings[:min(360, len(readings))]
        if len(window_1h) > 1:
            fuel_start = float(window_1h[-1].get("fuel_level_pct") or 0)
            fuel_end   = float(window_1h[0].get("fuel_level_pct") or 0)
            hourly_consumption = max(fuel_start - fuel_end, 0)
            result["fuel_consumption_1h"] = hourly_consumption
            # معدل طبيعي ~5% في الساعة، أي انحراف > 30% يعني مشكلة
            result["fuel_anomaly_ratio"] = hourly_consumption / max(5.0, 0.01)
        else:
            result["fuel_consumption_1h"] = 0.0
            result["fuel_anomaly_ratio"]  = 1.0

        return result

    def get_feature_names(self) -> List[str]:
        """قائمة بأسماء كل الخصائص (للنموذج)"""
        names = list(self.SENSOR_COLS)
        # rates
        names += ["coolant_temp_rate", "oil_temp_rate", "oil_pressure_rate",
                  "vibration_rate", "fuel_drain_rate"]
        # rolling stats
        key_sensors = ["coolant_temp", "oil_temp", "oil_pressure", "vibration_rms", "fuel_level_pct"]
        for win in self.WINDOWS:
            for s in key_sensors:
                for stat in ["mean", "std", "max", "min"]:
                    names.append(f"{s}_{stat}_{win}")
        # composite
        names += ["wear_index", "electrical_stress", "health_score",
                  "hours_since_service_risk"]
        # vibration
        names += ["vib_std_1h", "vib_peak_1h", "vib_crest", "vib_rms_trend",
                  "vib_x_dominance", "vib_y_dominance", "vib_z_dominance"]
        # fuel
        names += ["fuel_consumption_1h", "fuel_anomaly_ratio"]
        return names


# Instance عام
feature_engineer = FeatureEngineer()
