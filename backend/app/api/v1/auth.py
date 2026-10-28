"""API المصادقة وتسجيل الدخول"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, hash_password
from app.models.user import User
from app.schemas.alert import LoginRequest, TokenResponse
from datetime import datetime

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.phone == request.phone))
    users = result.scalars().all()
    
    print(f"Login attempt for phone {request.phone}. Found {len(users)} users.")
    authenticated_user = None
    for user in users:
        print(f"Checking user {user.role}, password_hash {user.password_hash}")
        if verify_password(request.password, user.password_hash):
            print(f"Password matched for user {user.role}!")
            authenticated_user = user
            break
            
    if not authenticated_user:
        print("No user matched the password!")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="رقم الهاتف او كلمة المرور غير صحيحة")

    if not authenticated_user.is_active:
        raise HTTPException(status_code=403, detail="الحساب غير مفعل")

    authenticated_user.last_login = datetime.utcnow()
    await db.commit()
    
    user = authenticated_user

    token = create_access_token({"sub": str(user.user_id), "role": user.role, "name": user.name})
    return TokenResponse(access_token=token, role=user.role, name=user.name, user_id=str(user.user_id))


@router.post("/register")
async def register(name: str, phone: str, password: str, role: str = "technician", db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.phone == phone))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="رقم الهاتف مستخدم مسبقا")

    user = User(name=name, phone=phone, password_hash=hash_password(password), role=role)
    db.add(user)
    await db.commit()
    return {"message": "تم انشاء الحساب بنجاح", "user_id": str(user.user_id)}
