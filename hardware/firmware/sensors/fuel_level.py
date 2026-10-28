"""حساس مستوى الوقود"""
from machine import ADC, Pin

class FuelSensor:
    def __init__(self, adc_pin):
        self.adc = ADC(Pin(adc_pin))
        self.adc.atten(ADC.ATTN_11DB)

    def read_percent(self) -> float:
        raw = self.adc.read()
        return min(100.0, max(0.0, (raw / 4095.0) * 100.0))
