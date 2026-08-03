from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.trips import router as trips_router
from app.api.v1.telemetries import router as telemetries_router
from app.api.v1.hazards import router as hazards_router
from app.api.v1.admin import router as admin_router
from app.api.v1.vehicles import router as vehicles_router
from app.api.v1.road_memory import router as road_memory_router
from app.api.v1.routes import router as routes_router
from app.api.v1.analytics import router as analytics_router

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(trips_router)
api_router.include_router(telemetries_router)
api_router.include_router(hazards_router)
api_router.include_router(admin_router)
api_router.include_router(vehicles_router)
api_router.include_router(road_memory_router)
api_router.include_router(routes_router)
api_router.include_router(analytics_router)
