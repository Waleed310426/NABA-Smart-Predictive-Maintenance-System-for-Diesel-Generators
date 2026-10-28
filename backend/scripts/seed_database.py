import sys
import os
import asyncio
from datetime import datetime, timedelta
from sqlalchemy import select

# إضافة مسار backend للنظام
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import AsyncSessionLocal, init_db
from app.core.security import hash_password
from app.models.user import User
from app.models.organization import Organization
from app.models.generator import Generator

async def seed_data():
    print("بدء عملية تعبئة قاعدة البيانات (Database Seeding)...")
    await init_db()
    
    async with AsyncSessionLocal() as session:
        # 1. إنشاء المستخدمين
        print("جاري التحقق من المستخدمين...")
        users_data = [
            {
                "name": "مدير النظام (Admin)",
                "phone": "773157823",
                "email": "admin@spmsdg.com",
                "password_hash": hash_password("lwma773157823"),
                "role": "admin",
                "is_active": True
            },
            {
                "name": "مهندس الصيانة (Engineer)",
                "phone": "773599055",
                "email": "eng@spmsdg.com",
                "password_hash": hash_password("lwma773157823"),
                "role": "engineer",
                "is_active": True
            },
            {
                "name": "فني الصيانة (Technician)",
                "phone": "773157823",
                "email": "tech@spmsdg.com",
                "password_hash": hash_password("123456"),
                "role": "technician",
                "is_active": True
            },
            {
                "name": "العميل (Client)",
                "phone": "773157823",
                "email": "client@spmsdg.com",
                "password_hash": hash_password("123456789"),
                "role": "client",
                "is_active": True
            }
        ]
        
        db_users = {}
        for u_data in users_data:
            stmt = select(User).where(User.role == u_data["role"])
            result = await session.execute(stmt)
            existing_user = result.scalars().first()
            if not existing_user:
                new_user = User(**u_data)
                session.add(new_user)
                await session.flush()
                db_users[u_data["role"]] = new_user.user_id
                print(f"  + تم إنشاء المستخدم: {u_data['name']}")
            else:
                db_users[u_data["role"]] = existing_user.user_id
                print(f"  - المستخدم موجود مسبقاً: {u_data['name']}")

        # 2. إنشاء المؤسسات
        print("جاري التحقق من المؤسسات...")
        orgs_data = [
            {
                "name": "شركة الاتصالات السعودية",
                "org_type": "تجاري",
                "location": "الرياض، المملكة العربية السعودية",
                "contact_name": "أحمد عبدالله",
                "contact_phone": "0500000004",
                "generators_count": 2
            },
            {
                "name": "مستشفى الملك فهد",
                "org_type": "صحي",
                "location": "جدة، المملكة العربية السعودية",
                "contact_name": "د. خالد منصور",
                "contact_phone": "0500000010",
                "generators_count": 1
            }
        ]
        
        db_orgs = []
        for o_data in orgs_data:
            stmt = select(Organization).where(Organization.name == o_data["name"])
            result = await session.execute(stmt)
            existing_org = result.scalars().first()
            if not existing_org:
                new_org = Organization(**o_data)
                session.add(new_org)
                await session.flush()
                db_orgs.append(new_org.org_id)
                print(f"  + تم إنشاء المؤسسة: {o_data['name']}")
            else:
                db_orgs.append(existing_org.org_id)
                print(f"  - المؤسسة موجودة مسبقاً: {o_data['name']}")

        # 3. إنشاء المولدات (Perkins)
        print("جاري التحقق من المولدات...")
        generators_data = [
            {
                "owner_id": db_users.get("client"),
                "name": "مولد برج الاتصالات - الرياض الرئيسي",
                "location": "برج STC - العليا",
                "model": "Perkins 400 Series",
                "capacity_kva": 50.0,
                "serial_number": "PRK-400-001",
                "install_date": datetime.now() - timedelta(days=365),
                "device_token": "esp32-prk400-001",
                "is_active": True
            },
            {
                "owner_id": db_users.get("client"),
                "name": "مولد المقسم الفرعي - الدمام",
                "location": "الدمام - حي الشاطئ",
                "model": "Perkins 1100 Series",
                "capacity_kva": 100.0,
                "serial_number": "PRK-1100-042",
                "install_date": datetime.now() - timedelta(days=180),
                "device_token": "esp32-prk1100-042",
                "is_active": True
            },
            {
                "owner_id": db_users.get("admin"), # Assuming Hospital doesn't have a specific login yet, give to admin
                "name": "المولد الاحتياطي لمبنى الطوارئ",
                "location": "مستشفى الملك فهد - جدة",
                "model": "Perkins 2000 Series",
                "capacity_kva": 500.0,
                "serial_number": "PRK-2000-088",
                "install_date": datetime.now() - timedelta(days=730),
                "device_token": "esp32-prk2000-088",
                "is_active": True
            }
        ]

        for g_data in generators_data:
            stmt = select(Generator).where(Generator.serial_number == g_data["serial_number"])
            result = await session.execute(stmt)
            existing_gen = result.scalars().first()
            if not existing_gen:
                new_gen = Generator(**g_data)
                session.add(new_gen)
                print(f"  + تم إنشاء المولد: {g_data['name']}")
            else:
                print(f"  - المولد موجود مسبقاً: {g_data['name']}")

        await session.commit()
        print("تم الانتهاء من تعبئة قاعدة البيانات بنجاح!")

if __name__ == "__main__":
    asyncio.run(seed_data())
