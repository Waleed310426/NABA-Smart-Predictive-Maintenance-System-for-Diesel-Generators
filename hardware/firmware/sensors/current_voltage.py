"""ACS712 + ZMPT101B - تيار وجهد"""
from machine import ADC, Pin

class PowerSensor:
    def __init__(self, current_pin, voltage_pin):
        self.current_adc = ADC(Pin(current_pin))
        self.voltage_adc = ADC(Pin(voltage_pin))
        self.current_adc.atten(ADC.ATTN_11DB)
        self.voltage_adc.atten(ADC.ATTN_11DB)

    def read_current(self) -> float:
        raw = self.current_adc.read()
        v = raw * 3.3 / 4095.0
        return abs((v - 1.65) / 0.066)

    def read_voltage(self) -> float:
        raw = self.voltage_adc.read()
        v = raw * 3.3 / 4095.0
        return v * (250.0 / 3.3)
