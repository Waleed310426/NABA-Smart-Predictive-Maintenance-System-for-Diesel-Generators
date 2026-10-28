"""خدمة ارسال SMS عبر Twilio"""
from app.config import settings


async def send_sms(to_number: str, message: str) -> bool:
    """ارسال SMS كقناة احتياطية"""
    if not settings.TWILIO_SID or settings.TWILIO_SID == "test_sid":
        print(f"[SMS SIM] To: {to_number} | {message}")
        return True
    try:
        from twilio.rest import Client
        client = Client(settings.TWILIO_SID, settings.TWILIO_TOKEN)
        msg = client.messages.create(
            body=message,
            from_=settings.TWILIO_FROM,
            to=to_number
        )
        return bool(msg.sid)
    except Exception as e:
        print(f"[SMS] خطا: {e}")
        return False
