import asyncio
import urllib.parse

import asyncpg

from app.core.config import get_settings


async def ensure_database_exists() -> None:
    """Create the configured PostgreSQL database if it does not exist yet."""
    dsn = get_settings().DATABASE_URL.replace("+asyncpg", "")
    parsed = urllib.parse.urlparse(dsn)
    db_name = parsed.path.lstrip("/")
    admin_dsn = parsed._replace(path="/postgres").geturl()

    conn = await asyncpg.connect(admin_dsn)
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = $1", db_name)
        if not exists:
            safe_name = db_name.replace('"', '""')
            await conn.execute(f'CREATE DATABASE "{safe_name}"')
            print(f"Created PostgreSQL database: {db_name}")
        else:
            print(f"PostgreSQL database already exists: {db_name}")
    finally:
        await conn.close()


if __name__ == "__main__":
    asyncio.run(ensure_database_exists())
