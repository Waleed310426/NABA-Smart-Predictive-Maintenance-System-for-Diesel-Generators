import asyncio
from app.core.database import AsyncSessionLocal
from app.models.user import User
from app.core.security import hash_password
from sqlalchemy import select
async def setup_admin():
    roles = [
        {"phone": "0500000000", "name": "مدير النظام", "role": "admin"},
        {"phone": "0500000001", "name": "مشرف الصيانة", "role": "supervisor"},
        {"phone": "0500000002", "name": "فني الصيانة", "role": "technician"},
        {"phone": "0500000003", "name": "المالك", "role": "owner"},
    ]

    async with AsyncSessionLocal() as db:
        for user_data in roles:
            result = await db.execute(select(User).where(User.phone == user_data["phone"]))
            user = result.scalar_one_or_none()
            if not user:
                user = User(
                    name=user_data["name"],
                    phone=user_data["phone"],
                    password_hash=hash_password("admin123"),
                    role=user_data["role"]
                )
                db.add(user)
                print(f"Created {user_data['role']}!")
            else:
                user.role = user_data["role"] # Update role if it changed
                user.name = user_data["name"]
                print(f"{user_data['role']} already exists, updated!")
        
        await db.commit()

asyncio.run(setup_admin())
