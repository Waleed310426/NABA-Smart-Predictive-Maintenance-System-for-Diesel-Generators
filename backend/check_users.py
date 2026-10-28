import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.user import User

async def check():
    async with AsyncSessionLocal() as s:
        res = await s.execute(select(User.phone, User.role))
        print("Users in DB:")
        print(res.all())

asyncio.run(check())
