"""DS3231 - ادارة الوقت الدقيق"""
import utime

class RTCManager:
    def __init__(self, i2c):
        self.i2c = i2c

    def get_timestamp(self) -> int:
        return utime.time()
