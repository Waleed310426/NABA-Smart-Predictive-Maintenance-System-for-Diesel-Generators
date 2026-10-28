"""حساس ضغط الزيت (Analog)"""
from machine import ADC, Pin

class OilPressureSensor:
    def __init__(self, adc_pin):
        self.adc = ADC(Pin(adc_pin))
        self.adc.atten(ADC.ATTN_11DB)

    def read(self) -> float:
        raw = self.adc.read()
        voltage = raw * 3.3 / 4095.0
        return max(0, (voltage / 3.3) * 10.0)
