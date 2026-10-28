import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.user import User
from app.core.security import verify_password

async def test():
    async with AsyncSessionLocal() as s:
        res = await s.execute(select(User).where(User.phone == '773157823'))
        users = res.scalars().all()
        for u in users:
            print(f"User: {u.role}, Password Hash: {u.password_hash}")
            if verify_password("123456", u.password_hash):
                print(" -> Password 123456 matches!")
            if verify_password("lwma773157823", u.password_hash):
                print(" -> Password lwma773157823 matches!")

asyncio.run(test())
