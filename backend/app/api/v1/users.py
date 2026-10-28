"""API إدارة المستخدمين"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user, hash_password
from app.models.user import User
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class UserCreate(BaseModel):
    name: str
    phone: str
    password: str
    role: str = "technician"
    email: Optional[str] = None
    whatsapp_number: Optional[str] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    email: Optional[str] = None
    whatsapp_number: Optional[str] = None
    password: Optional[str] = None


def _user_dict(u: User) -> dict:
    return {
        "user_id": u.user_id,
        "name": u.name,
        "phone": u.phone,
        "email": u.email,
        "role": u.role,
        "whatsapp_number": u.whatsapp_number,
        "is_active": u.is_active,
        "last_login": u.last_login.isoformat() if u.last_login else None,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    }


@router.get("/")
async def list_users(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """قائمة جميع المستخدمين"""
    result = await db.execute(select(User).order_by(User.created_at))
    users = result.scalars().all()
    return [_user_dict(u) for u in users]


@router.post("/")
async def create_user(
    data: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """إضافة مستخدم جديد"""
    if current_user.get("role") not in ("admin", "owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك بإضافة مستخدمين")

    existing = await db.execute(select(User).where(User.phone == data.phone))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="رقم الهاتف مستخدم مسبقاً")

    user = User(
        name=data.name,
        phone=data.phone,
        password_hash=hash_password(data.password),
        role=data.role,
        email=data.email,
        whatsapp_number=data.whatsapp_number,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {"message": "تم إنشاء المستخدم بنجاح", "user": _user_dict(user)}


@router.put("/{user_id}")
async def update_user(
    user_id: str,
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """تعديل مستخدم"""
    if current_user.get("role") not in ("admin", "owner"):
        raise HTTPException(status_code=403, detail="غير مصرح")

    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")

    if data.name is not None:
        user.name = data.name
    if data.role is not None:
        user.role = data.role
    if data.is_active is not None:
        user.is_active = data.is_active
    if data.email is not None:
        user.email = data.email
    if data.whatsapp_number is not None:
        user.whatsapp_number = data.whatsapp_number
    if data.password:
        user.password_hash = hash_password(data.password)

    await db.commit()
    await db.refresh(user)
    return {"message": "تم التحديث بنجاح", "user": _user_dict(user)}


@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """حذف مستخدم"""
    if current_user.get("role") not in ("admin", "owner"):
        raise HTTPException(status_code=403, detail="غير مصرح")

    if user_id == current_user.get("user_id"):
        raise HTTPException(status_code=400, detail="لا يمكنك حذف حسابك الخاص")

    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")

    await db.delete(user)
    await db.commit()
    return {"message": "تم حذف المستخدم بنجاح"}