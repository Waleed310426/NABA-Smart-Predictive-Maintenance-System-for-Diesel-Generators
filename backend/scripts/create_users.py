"""إنشاء المستخدمين المحددين من قبل المالك"""
import asyncio
import sys
import os
import uuid

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.core.database import AsyncSessionLocal
from app.core.security import hash_password
from app.models.user import User
from sqlalchemy import select


USERS = [
    {
        "name":     "مدير النظام",
        "phone":    "773157823",
        "password": "lwma773157823",
        "role":     "admin",
        "whatsapp": "773157823",
    },
    {
        "name":     "مهندس الصيانة",
        "phone":    "773599055",
        "password": "lwma773157823",
        "role":     "supervisor",
        "whatsapp": "773599055",
    },
]


async def create_users():
    async with AsyncSessionLocal() as db:
        for u in USERS:
            # حذف المستخدم القديم إن وجد
            result = await db.execute(select(User).where(User.phone == u["phone"]))
            existing = result.scalar_one_or_none()
            if existing:
                await db.delete(existing)
                await db.flush()
                print(f"[DELETE] removed old user {u['phone']}")

            user = User(
                user_id=str(uuid.uuid4()),
                name=u["name"],
                phone=u["phone"],
                password_hash=hash_password(u["password"]),
                role=u["role"],
                whatsapp_number=u["whatsapp"],
                is_active=True,
                subscription_plan="premium",
            )
            db.add(user)
            print(f"[OK] created: {u['name']} / phone: {u['phone']}")

        await db.commit()

    print("")
    print("=" * 45)
    print("  تم انشاء المستخدمين بنجاح!")
    print("=" * 45)
    for u in USERS:
        print(f"  {u['name']}: {u['phone']} / {u['password']}")
    print("=" * 45)


if __name__ == "__main__":
    asyncio.run(create_users())
