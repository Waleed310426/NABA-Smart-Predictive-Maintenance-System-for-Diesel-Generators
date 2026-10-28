import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.generator import Generator

async def check():
    async with AsyncSessionLocal() as db:
        res = await db.execute(select(Generator))
        gens = res.scalars().all()
        print(f'Total generators: {len(gens)}')
        for g in gens:
            print(f' - {g.name} (active: {g.is_active})')

asyncio.run(check())
