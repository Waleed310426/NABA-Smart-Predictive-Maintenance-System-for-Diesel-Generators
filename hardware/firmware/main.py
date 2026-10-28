"""
PPMIS - وحدة الحافة ESP32
MicroPython Firmware
"""
import utime
import ujson
from machine import Pin, I2C, ADC, Timer
import network

# استيراد الحساسات
from sensors.temperature import TemperatureSensor
from sensors.vibration import VibrationSensor
from sensors.pressure import OilPressureSensor
from sensors.current_voltage import PowerSensor
from sensors.fuel_level import FuelSensor

# استيراد الاتصال والتخزين
from communication.mqtt_client import MQTTManager
from communication.gsm_handler import GSMHandler
from storage.sd_manager import SDManager
from storage.rtc_manager import RTCManager
from ai.tinyml_model import TinyMLPredictor
import config

# ===========================================
# اعداد الحساسات
# ===========================================
i2c = I2C(0, sda=Pin(21), scl=Pin(22), freq=400000)

temp_coolant = TemperatureSensor(pin=4, sensor_index=0)
temp_oil     = TemperatureSensor(pin=4, sensor_index=1)
vibration    = VibrationSensor(i2c)
oil_pressure = OilPressureSensor(adc_pin=34)
power        = PowerSensor(current_pin=35, voltage_pin=36)
fuel         = FuelSensor(adc_pin=33)

# ===========================================
# اعداد الخدمات
# ===========================================
sd_mgr  = SDManager()
mqtt    = MQTTManager(config.GENERATOR_ID, config.DEVICE_TOKEN)
gsm     = GSMHandler()
rtc     = RTCManager(i2c)
ai      = TinyMLPredictor()

# LED للحالة
led_safe    = Pin(2,  Pin.OUT)
led_warning = Pin(4,  Pin.OUT)
led_danger  = Pin(5,  Pin.OUT)
buzzer      = Pin(15, Pin.OUT)

running_hours = config.INITIAL_RUNNING_HOURS


def read_sensors() -> dict:
    """قراءة كل الحساسات دفعة واحدة"""
    global running_hours
    running_hours += config.SAMPLE_INTERVAL / 3600.0

    try:
        return {
            "gen_id":        config.GENERATOR_ID,
            "ts":            rtc.get_timestamp(),
            "coolant_temp":  round(temp_coolant.read(), 2),
            "oil_temp":      round(temp_oil.read(), 2),
            "oil_pressure":  round(oil_pressure.read(), 3),
            "vibration_rms": round(vibration.read_rms(), 4),
            "vib_x":         round(vibration.x, 4),
            "vib_y":         round(vibration.y, 4),
            "vib_z":         round(vibration.z, 4),
            "current_amp":   round(power.read_current(), 2),
            "voltage_v":     round(power.read_voltage(), 1),
            "fuel_pct":      round(fuel.read_percent(), 1),
            "running_hours": round(running_hours, 2),
        }
    except Exception as e:
        print("خطا في قراءة الحساسات:", e)
        return {}


def set_status_led(risk_class: int):
    """تشغيل LED المناسب حسب مستوى الخطر"""
    led_safe.value(risk_class == 0)
    led_warning.value(risk_class == 1)
    led_danger.value(risk_class == 2)
    if risk_class == 2:
        buzzer.value(1)
        utime.sleep_ms(500)
        buzzer.value(0)


def upload_stored_data():
    """رفع البيانات المخزنة عند عودة الاتصال"""
    if not sd_mgr.has_pending():
        return
    batch = sd_mgr.get_batch(max_records=50)
    if batch and mqtt.is_connected():
        payload = ujson.dumps({"readings": batch})
        if mqtt.publish(f"perkins/{config.GENERATOR_ID}/bulk", payload):
            sd_mgr.mark_uploaded(len(batch))
            print(f"تم رفع {len(batch)} قراءة مخزنة")


def main_loop():
    """الحلقة الرئيسية كل 10 ثوان"""
    print(f"\n[PPMIS] المولد: {config.GENERATOR_ID}")

    reading = read_sensors()
    if not reading:
        return

    # تحليل AI محلي
    risk = ai.predict(reading)
    set_status_led(risk)
    print(f"خطر: {risk} | حرارة: {reading.get('coolant_temp')} | ضغط: {reading.get('oil_pressure')}")

    payload = ujson.dumps(reading)

    # محاولة الارسال
    if mqtt.is_connected():
        mqtt.publish(f"perkins/{config.GENERATOR_ID}/telemetry", payload)
        upload_stored_data()
    else:
        # حفظ محلي
        sd_mgr.save(reading)
        # محاولة GSM
        gsm.send_data(payload)


# تشغيل الحلقة كل 10 ثوان
timer = Timer(0)
timer.init(
    period=config.SAMPLE_INTERVAL * 1000,
    mode=Timer.PERIODIC,
    callback=lambda t: main_loop()
)

print("[PPMIS] النظام يعمل - المولد:", config.GENERATOR_ID)
main_loop()
