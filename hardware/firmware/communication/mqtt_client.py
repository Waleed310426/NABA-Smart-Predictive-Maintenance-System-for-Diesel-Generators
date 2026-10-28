"""MQTT Client للـ ESP32"""

class MQTTManager:
    def __init__(self, generator_id, device_token):
        self.generator_id = generator_id
        self.device_token = device_token
        self.client = None
        self._connected = False
        self._connect()

    def _connect(self):
        try:
            import config
            from umqtt.simple import MQTTClient
            self.client = MQTTClient(
                client_id=self.generator_id,
                server=config.MQTT_HOST,
                port=config.MQTT_PORT,
                keepalive=60
            )
            self.client.connect()
            self._connected = True
            print("[MQTT] متصل")
        except Exception as e:
            print("[MQTT] فشل الاتصال:", e)
            self._connected = False

    def is_connected(self) -> bool:
        return self._connected

    def publish(self, topic: str, payload: str) -> bool:
        try:
            self.client.publish(topic.encode(), payload.encode())
            return True
        except Exception as e:
            self._connected = False
            print("[MQTT] فشل الارسال:", e)
            return False
