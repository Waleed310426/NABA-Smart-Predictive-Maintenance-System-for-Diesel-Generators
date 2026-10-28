"""DS18B20 - حساس درجة الحرارة"""
import onewire, ds18x20, utime

class TemperatureSensor:
    def __init__(self, pin, sensor_index=0):
        from machine import Pin
        ow = onewire.OneWire(Pin(pin))
        self.ds = ds18x20.DS18X20(ow)
        self.roms = self.ds.scan()
        self.index = sensor_index if sensor_index < len(self.roms) else 0

    def read(self) -> float:
        if not self.roms:
            return 0.0
        self.ds.convert_temp()
        utime.sleep_ms(750)
        return self.ds.read_temp(self.roms[self.index])
