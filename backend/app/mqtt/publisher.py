"""MQTT Publisher — إرسال أوامر وإشعارات للوحدات"""
import json
import asyncio
from typing import Optional
try:
    import paho.mqtt.client as mqtt
except ImportError:
    mqtt = None


class MQTTPublisher:
    def __init__(self):
        self.client: Optional[any] = None
        self.connected = False

    def connect(self, host: str = "localhost", port: int = 1883):
        if mqtt is None:
            print("[MQTT Publisher] paho-mqtt غير مثبت")
            return
        try:
            self.client = mqtt.Client(client_id="ppmis_publisher")
            self.client.connect(host, port, 60)
            self.client.loop_start()
            self.connected = True
            print(f"[MQTT Publisher] متصل بـ {host}:{port}")
        except Exception as e:
            print(f"[MQTT Publisher] فشل الاتصال: {e}")

    def publish_command(self, generator_id: str, command: dict):
        """إرسال أمر للوحدة"""
        if not self.connected or not self.client:
            return
        topic   = f"perkins/{generator_id}/command"
        payload = json.dumps(command, ensure_ascii=False)
        self.client.publish(topic, payload, qos=1)

    def publish_alert(self, generator_id: str, alert: dict):
        """إرسال تنبيه للوحدة (لتشغيل صوت/ضوء)"""
        if not self.connected or not self.client:
            return
        topic   = f"perkins/{generator_id}/alert"
        payload = json.dumps(alert, ensure_ascii=False)
        self.client.publish(topic, payload, qos=1)

    def disconnect(self):
        if self.client:
            self.client.loop_stop()
            self.client.disconnect()
            self.connected = False


# Instance عام
mqtt_publisher = MQTTPublisher()
