from typing import Optional
import redis.asyncio as aioredis
from app.core.config import settings
from app.core.logger import logger

class RedisClientManager:
    _instance: Optional[aioredis.Redis] = None

    @classmethod
    async def get_client(cls) -> aioredis.Redis:
        if cls._instance is None:
            cls._instance = aioredis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True
            )
            logger.info("Connected to Redis cache server.")
        return cls._instance

    @classmethod
    async def close(cls):
        if cls._instance:
            await cls._instance.close()
            cls._instance = None
            logger.info("Closed Redis connection.")

async def get_redis() -> aioredis.Redis:
    return await RedisClientManager.get_client()
