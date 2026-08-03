import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "RoadSense AI"
    ENV: str = "development"
    LOG_LEVEL: str = "INFO"
    
    # Database
    POSTGRES_SERVER: str = os.getenv("POSTGRES_SERVER", "localhost")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "drivememory_user")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "drivememory_secret_pass")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "drivememory_db")
    
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql+asyncpg://drivememory_user:drivememory_secret_pass@localhost:5432/drivememory_db"
    )
    
    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super_secret_jwt_key_drivememory_ai_production_2026_change_me")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours
    
    # Microservices
    ML_SERVICE_URL: str = os.getenv("ML_SERVICE_URL", "http://localhost:8001")

    class Config:
        case_sensitive = True

settings = Settings()
