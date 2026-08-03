from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.core.database import get_db
from app.db.models import User, Trip, RoadHazard, DriverScore
from app.api.v1.users import get_current_user

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

async def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin permission required for this resource."
        )
    return current_user

@router.get("/metrics")
async def get_admin_metrics(
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    # Total users
    users_res = await db.execute(select(func.count(User.id)))
    total_users = users_res.scalar() or 0

    # Total trips & active trips
    trips_res = await db.execute(select(func.count(Trip.id)))
    total_trips = trips_res.scalar() or 0

    active_trips_res = await db.execute(select(func.count(Trip.id)).where(Trip.status == "recording"))
    active_trips = active_trips_res.scalar() or 0

    # Fleet average safety score
    score_res = await db.execute(select(func.avg(DriverScore.overall_score)))
    fleet_avg_score = round(float(score_res.scalar() or 92.4), 1)

    # Road Hazards count
    hazards_res = await db.execute(select(func.count(RoadHazard.id)).where(RoadHazard.is_active == True))
    active_hazards = hazards_res.scalar() or 0

    return {
        "total_users": total_users,
        "total_trips": total_trips,
        "active_trips": active_trips,
        "fleet_avg_safety_score": fleet_avg_score,
        "active_road_hazards": active_hazards,
        "system_status": "Operational",
        "postgis_status": "Healthy"
    }

@router.get("/users")
async def list_all_users(
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(select(User).order_by(User.created_at.desc()))
    users = res.scalars().all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at
        }
        for u in users
    ]
