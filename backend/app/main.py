from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logger import logger
from app.core.database import engine
from app.db.base import Base
from app.api.v1.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing DriveMemory AI FastAPI application...")
    # Initialize PostGIS and SQLAlchemy tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database schema & spatial tables created successfully.")
    yield
    logger.info("Shutting down RoadSense AI FastAPI application...")

app = FastAPI(
    title="RoadSense AI Backend",
    description="Backend API gateway for RoadSense AI platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.get("/", tags=["Health Check"])
async def root_health_check():
    return {
        "service": settings.PROJECT_NAME,
        "status": "online",
        "environment": settings.ENV,
        "version": "1.0.0",
        "docs": "/docs"
    }
