from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from geoalchemy2.shape import from_shape
from shapely.geometry import Point
from app.core.database import get_db
from app.db.models import User, RoadHazard
from app.schemas.hazard import RoadHazardCreate, RoadHazardOut
from app.api.v1.users import get_current_user

router = APIRouter(prefix="/hazards", tags=["Road Hazards"])

@router.post("", response_model=RoadHazardOut, status_code=status.HTTP_201_CREATED)
async def report_road_hazard(
    hazard_in: RoadHazardCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    geom = from_shape(Point(hazard_in.longitude, hazard_in.latitude), srid=4326)

    hazard = RoadHazard(
        reported_by_user_id=current_user.id,
        hazard_type=hazard_in.hazard_type,
        severity=hazard_in.severity or "medium",
        latitude=hazard_in.latitude,
        longitude=hazard_in.longitude,
        description=hazard_in.description,
        location=geom
    )
    db.add(hazard)
    await db.commit()
    await db.refresh(hazard)
    return hazard

@router.get("", response_model=List[RoadHazardOut])
async def list_road_hazards(
    active_only: bool = True,
    db: AsyncSession = Depends(get_db)
):
    query = select(RoadHazard)
    if active_only:
        query = query.where(RoadHazard.is_active == True)
    query = query.order_by(RoadHazard.created_at.desc())
    res = await db.execute(query)
    return res.scalars().all()
