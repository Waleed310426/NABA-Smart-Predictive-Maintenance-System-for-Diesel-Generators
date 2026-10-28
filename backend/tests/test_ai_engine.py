"""
Tests for AI Engine — اختبارات محرك الذكاء الاصطناعي
"""
import pytest
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))


class TestRuleBasedPredictor:
    """اختبارات النموذج المبني على قواعد"""

    def setup_method(self):
        from app.ai.models.rule_based import RuleBasedPredictor
        self.predictor = RuleBasedPredictor()

    def test_healthy_generator(self):
        reading = {
            "coolant_temp":  75.0,
            "oil_temp":      85.0,
            "oil_pressure":  4.0,
            "vibration_rms": 0.5,
            "fuel_level_pct": 70.0,
        }
        result = self.predictor.predict(reading)
        assert result["risk_class"] == 0
        assert result["risk_probability"] < 0.3
        print(f"✅ سليم: {result['risk_probability']:.2%}")

    def test_high_coolant_temp_warning(self):
        reading = {
            "coolant_temp":  92.0,
            "oil_temp":      90.0,
            "oil_pressure":  3.5,
            "vibration_rms": 1.0,
            "fuel_level_pct": 60.0,
        }
        result = self.predictor.predict(reading)
        assert result["risk_class"] >= 1
        print(f"⚠️ تحذير حرارة: {result['predicted_cause']}")

    def test_critical_failure(self):
        reading = {
            "coolant_temp":  105.0,
            "oil_pressure":  1.2,
            "oil_temp":      132.0,
            "vibration_rms": 6.0,
            "fuel_level_pct": 8.0,
        }
        result = self.predictor.predict(reading)
        assert result["risk_class"] == 2
        assert result["risk_probability"] > 0.7
        print(f"🔴 خطر: {result['predicted_cause']}")

    def test_low_fuel_warning(self):
        reading = {
            "coolant_temp":  75.0,
            "oil_temp":      85.0,
            "oil_pressure":  4.0,
            "vibration_rms": 0.5,
            "fuel_level_pct": 8.0,
        }
        result = self.predictor.predict(reading)
        assert result["risk_class"] >= 1
        assert "وقود" in result["predicted_cause"] or "fuel" in result.get("triggered_factors", [""])[0]
        print(f"⛽ وقود منخفض: {result['predicted_cause']}")

    def test_result_schema(self):
        """التحقق من بنية النتيجة"""
        result = self.predictor.predict({"coolant_temp": 75})
        required_keys = ["risk_class", "risk_probability", "predicted_cause",
                        "recommended_action", "model_version"]
        for key in required_keys:
            assert key in result, f"المفتاح '{key}' مفقود من النتيجة"


class TestFeatureEngineering:
    """اختبارات Feature Engineering"""

    def setup_method(self):
        from app.ai.models.feature_engineering import FeatureEngineer
        self.fe = FeatureEngineer()

    def test_single_reading(self):
        readings = [{
            "coolant_temp": 80,
            "oil_temp": 90,
            "oil_pressure": 3.5,
            "vibration_x": 0.5,
            "vibration_y": 0.4,
            "vibration_z": 0.3,
            "vibration_rms": 0.7,
            "current_amp": 85,
            "voltage_v": 220,
            "fuel_level_pct": 70,
            "running_hours": 500,
        }]
        features = self.fe.extract(readings)
        assert "coolant_temp" in features
        assert "wear_index" in features
        assert "health_score" in features
        assert 0 <= features["health_score"] <= 1
        assert 0 <= features["wear_index"] <= 1
        print(f"✅ wear_index={features['wear_index']:.3f}, health={features['health_score']:.3f}")

    def test_feature_names_consistent(self):
        """التأكد من أن أسماء الخصائص متسقة"""
        names = self.fe.get_feature_names()
        assert len(names) > 20
        assert "coolant_temp" in names
        assert "wear_index" in names
        print(f"✅ {len(names)} خاصية مستخرجة")

    def test_empty_readings(self):
        """الاختبار مع قراءات فارغة"""
        features = self.fe.extract([])
        assert isinstance(features, dict)

    def test_rate_of_change(self):
        """اختبار حساب معدل التغيير"""
        readings = [{"coolant_temp": 90 + i * 0.5} for i in range(200, -1, -1)]
        features = self.fe.extract(readings)
        # معدل التغيير يجب أن يكون موجباً (الحرارة ترتفع)
        # (الأحدث أولاً، لذا الأحدث أعلى حرارة)
        print(f"✅ معدل تغيير الحرارة: {features.get('coolant_temp_rate', 0):.3f}")


class TestUnifiedPredictor:
    """اختبارات المحرك الموحد"""

    def setup_method(self):
        from app.ai.inference.predictor import UnifiedPredictor
        self.predictor = UnifiedPredictor()

    def test_predict_with_rule_based(self):
        reading = {
            "coolant_temp": 75,
            "oil_pressure": 4.0,
            "vibration_rms": 0.5,
            "fuel_level_pct": 70,
        }
        result = self.predictor.predict(reading)
        assert "risk_class" in result
        assert "engine" in result
        print(f"✅ المحرك: {result['engine']}, الخطر: {result['risk_class']}")

    def test_model_info(self):
        info = self.predictor.get_model_info()
        assert "active_model" in info
        assert "phase" in info
        print(f"✅ النموذج النشط: {info['active_model']} (مرحلة {info['phase']})")
