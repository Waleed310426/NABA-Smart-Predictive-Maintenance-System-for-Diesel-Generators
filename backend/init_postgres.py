import asyncio
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

async def main():
    from app.core.database import init_db
    from app.main import seed_default_users
    
    print("Creating tables in PostgreSQL...")
    await init_db()
    print("[OK] Tables created!")
    
    print("Seeding default users...")
    await seed_default_users()
    print("[OK] Users seeded!")

if __name__ == "__main__":
    asyncio.run(main())
