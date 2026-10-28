"""SIM800L GSM Handler"""
from machine import UART, Pin
import utime

class GSMHandler:
    def __init__(self):
        self.uart = UART(1, baudrate=9600, tx=17, rx=16)
        self._init_gsm()

    def _init_gsm(self):
        self._cmd("AT", timeout=1000)
        self._cmd("AT+CMGF=1", timeout=500)

    def _cmd(self, cmd, timeout=2000):
        self.uart.write((cmd + "\r\n").encode())
        utime.sleep_ms(timeout)
        return self.uart.read()

    def send_data(self, payload: str) -> bool:
        print("[GSM] ارسال عبر بيانات الجوال...")
        return False
