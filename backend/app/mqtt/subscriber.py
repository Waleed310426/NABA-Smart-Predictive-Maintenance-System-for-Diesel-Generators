"""MQTT Subscriber - استقبال بيانات ESP32"""
import json
import asyncio
import paho.mqtt.client as mqtt
from app.config import settings
from app.core.database import AsyncSessionLocal


def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print("[MQTT] متصل بالـ Broker بنجاح")
        client.subscribe("perkins/+/telemetry")
        client.subscribe("perkins/+/alert")
        client.subscribe("perkins/+/status")
    else:
        print(f"[MQTT] فشل الاتصال - كود: {rc}")


def on_message(client, userdata, msg):
    try:
        topic = msg.topic
        payload = json.loads(msg.payload.decode("utf-8"))
        parts = topic.split("/")

        if len(parts) < 3:
            return

        generator_id = parts[1]
        msg_type = parts[2]

        loop = asyncio.get_event_loop()
        if msg_type == "telemetry":
            loop.create_task(process_telemetry(generator_id, payload))
        elif msg_type == "status":
            print(f"[MQTT] حالة المولد {generator_id}: {payload}")

    except Exception as e:
        print(f"[MQTT] خطا في معالجة الرسالة: {e}")


async def process_telemetry(generator_id: str, payload: dict):
    """معالجة بيانات الحساسات الواردة"""
    try:
        import uuid
        from app.services.ai_service import analyze_reading
        from app.services.alert_service import create_alert, build_whatsapp_message
        from app.core.websocket import ws_manager
        from app.models.sensor_reading import SensorReading
        from app.models.generator import Generator
        from sqlalchemy import select

        async with AsyncSessionLocal() as db:
            # التحقق من وجود المولد
            gen_uuid = uuid.UUID(generator_id)
            result = await db.execute(
                select(Generator).where(Generator.generator_id == gen_uuid)
            )
            generator = result.scalar_one_or_none()
            if not generator:
                print(f"[MQTT] مولد غير موجود: {generator_id}")
                return

            # حفظ القراءة
            reading = SensorReading(generator_id=gen_uuid, **{
                k: v for k, v in payload.items()
                if k not in ["gen_id", "ts"] and hasattr(SensorReading, k)
            })
            db.add(reading)

            # تحليل AI
            prediction = await analyze_reading(db, payload, gen_uuid)
            await db.commit()

            # ارسال للـ WebSocket
            await ws_manager.broadcast(generator_id, {
                "type": "reading",
                "data": payload,
                "prediction": prediction,
            })

            # ارسال تنبيه اذا خطر
            if prediction["risk_class"] >= 1:
                alert = await create_alert(db, gen_uuid, prediction, generator.name, generator.location)
                await db.commit()
                await ws_manager.broadcast_alert({
                    "generator_id": generator_id,
                    "generator_name": generator.name,
                    "alert_id": alert.alert_id,
                    "severity": alert.severity,
                    "message": alert.message_ar,
                })
                print(f"[ALERT] تنبيه ارسل للمولد {generator.name} - خطر {prediction['risk_class']}")

    except Exception as e:
        print(f"[MQTT] خطا في معالجة التلميترا: {e}")


async def start_mqtt_client():
    """تشغيل MQTT Client في الخلفية"""
    client = mqtt.Client(client_id="ppmis_server")
    client.on_connect = on_connect
    client.on_message = on_message

    if settings.MQTT_USERNAME:
        client.username_pw_set(settings.MQTT_USERNAME, settings.MQTT_PASSWORD)

    try:
        client.connect(settings.MQTT_HOST, settings.MQTT_PORT, 60)
        print(f"[MQTT] جار الاتصال بـ {settings.MQTT_HOST}:{settings.MQTT_PORT}")
        client.loop_start()
    except Exception as e:
        print(f"[MQTT] تحذير: لا يمكن الاتصال بـ Broker - {e}")
        print("[MQTT] النظام يعمل بدون MQTT (وضع التطوير)")
