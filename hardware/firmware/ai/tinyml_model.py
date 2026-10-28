"""نموذج AI مصغر يعمل مباشرة على ESP32"""

class TinyMLPredictor:
    THRESHOLDS = {
        "coolant_temp_warn": 90.0,
        "coolant_temp_crit": 100.0,
        "oil_pressure_warn": 2.0,
        "oil_pressure_crit": 1.5,
        "vibration_rms_warn": 3.0,
        "vibration_rms_crit": 5.0,
        "fuel_warn": 20.0,
        "fuel_crit": 10.0,
    }

    def predict(self, reading: dict) -> int:
        score = 0
        t = self.THRESHOLDS

        ct = reading.get("coolant_temp", 0) or 0
        if ct >= t["coolant_temp_crit"]: score += 3
        elif ct >= t["coolant_temp_warn"]: score += 1

        op = reading.get("oil_pressure", 10) or 10
        if 0 < op <= t["oil_pressure_crit"]: score += 3
        elif 0 < op <= t["oil_pressure_warn"]: score += 1

        vib = reading.get("vibration_rms", 0) or 0
        if vib >= t["vibration_rms_crit"]: score += 2
        elif vib >= t["vibration_rms_warn"]: score += 1

        fuel = reading.get("fuel_pct", 100) or 100
        if fuel <= t["fuel_crit"]: score += 2
        elif fuel <= t["fuel_warn"]: score += 1

        if score >= 5: return 2
        elif score >= 2: return 1
        return 0
