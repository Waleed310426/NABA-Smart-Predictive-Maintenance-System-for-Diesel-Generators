"""MPU6050 - حساس الاهتزاز 3 محاور"""
import math

class VibrationSensor:
    MPU6050_ADDR = 0x68
    ACCEL_XOUT_H = 0x3B
    PWR_MGMT_1   = 0x6B

    def __init__(self, i2c):
        self.i2c = i2c
        self.x = self.y = self.z = 0.0
        try:
            self.i2c.writeto_mem(self.MPU6050_ADDR, self.PWR_MGMT_1, b"\x00")
        except:
            print("تحذير: MPU6050 غير متصل")

    def _read_raw(self):
        data = self.i2c.readfrom_mem(self.MPU6050_ADDR, self.ACCEL_XOUT_H, 6)
        def to_signed(val):
            return val if val < 32768 else val - 65536
        ax = to_signed((data[0] << 8) | data[1]) / 16384.0
        ay = to_signed((data[2] << 8) | data[3]) / 16384.0
        az = to_signed((data[4] << 8) | data[5]) / 16384.0
        return ax, ay, az

    def read_rms(self) -> float:
        try:
            ax, ay, az = self._read_raw()
            self.x, self.y, self.z = ax, ay, az
            return math.sqrt(ax*ax + ay*ay + az*az)
        except:
            return 0.0
