"""API Notifications Test Endpoints"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user
from app.services.whatsapp_service import send_whatsapp
from app.services.sms_service import send_sms
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

class NotifRequest(BaseModel):
    phone: str
    message: str

@router.post("/test-whatsapp")
async def test_whatsapp(req: NotifRequest, current_user: dict = Depends(get_current_user)):
    """Send a test WhatsApp message"""
    try:
        result = await send_whatsapp(req.phone, req.message)
        return {"success": True, "message": "WhatsApp sent", "detail": str(result)}
    except Exception as e:
        logger.error(f"WhatsApp test failed: {e}")
        return {"success": False, "detail": str(e)}

@router.post("/test-sms")
async def test_sms(req: NotifRequest, current_user: dict = Depends(get_current_user)):
    """Send a test SMS message"""
    try:
        result = send_sms(req.phone, req.message)
        return {"success": True, "message": "SMS sent", "detail": str(result)}
    except Exception as e:
        logger.error(f"SMS test failed: {e}")
        return {"success": False, "detail": str(e)}