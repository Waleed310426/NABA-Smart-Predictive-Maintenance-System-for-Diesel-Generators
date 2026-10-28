import httpx
import asyncio

async def test_api():
    async with httpx.AsyncClient() as client:
        # Login
        r_login = await client.post('http://localhost:8000/api/v1/auth/login', json={'phone': '775055370', 'password': 'admin123'})
        if r_login.status_code != 200:
            print(f'Login failed: {r_login.status_code}')
            return
        token = r_login.json()['access_token']
        print(f'Got token: {token[:10]}...')
        
        # Get overview
        r_overview = await client.get('http://localhost:8000/api/v1/generators/overview', headers={'Authorization': f'Bearer {token}'})
        print(f'Overview status: {r_overview.status_code}')
        if r_overview.status_code != 200:
            print(f'Error: {r_overview.status_code}')
        else:
            data = r_overview.json()
            print(f'Overview length: {len(data)}')
            if len(data) > 0:
                print(f'First item keys: {list(data[0].keys())}')

asyncio.run(test_api())
