"""خدمة ارسال رسائل واتساب"""
import httpx
from app.config import settings


async def send_whatsapp(to_number: str, message: str) -> bool:
    """ارسال رسالة واتساب عبر Business API"""
    if not settings.WHATSAPP_TOKEN or settings.WHATSAPP_TOKEN == "test_token":
        print(f"[WhatsApp SIM] To: {to_number}\n{message}\n")
        return True

    url = f"https://graph.facebook.com/v17.0/{settings.WHATSAPP_PHONE_ID}/messages"
    headers = {
        "Authorization": f"Bearer {settings.WHATSAPP_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "text",
        "text": {"body": message},
    }
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(url, json=payload, headers=headers)
            return response.status_code == 200
    except Exception as e:
        print(f"[WhatsApp] خطا: {e}")
        return False
