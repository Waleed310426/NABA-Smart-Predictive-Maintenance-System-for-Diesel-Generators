import asyncio
from sqlalchemy import select, desc
from app.core.database import AsyncSessionLocal
from app.models.generator import Generator
from app.models.sensor_reading import SensorReading
from app.services.ai_service import get_latest_prediction

async def test_overview():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Generator).where(Generator.is_active == True))
        generators = result.scalars().all()
        print(f'Found {len(generators)} generators')
        for gen in generators:
            print(f'Checking gen {gen.name}')
            pred = await get_latest_prediction(db, gen.generator_id)
            print(f'  pred: {pred}')
            latest_reading = await db.execute(
                select(SensorReading)
                .where(SensorReading.generator_id == gen.generator_id)
                .order_by(desc(SensorReading.timestamp))
                .limit(1)
            )
            lr = latest_reading.scalar_one_or_none()
            print(f'  lr: {lr}')
            
            risk_prob = pred["risk_probability"] if pred else None
            if risk_prob is not None:
                health_score = round(max(0, min(100, (1 - risk_prob) * 100)))
            else:
                health_score = 85 if lr else 50
            print(f'  health_score: {health_score}')

asyncio.run(test_overview())
