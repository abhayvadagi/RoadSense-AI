from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.db.models import RoadSegmentMemory, Trip, User
from app.schemas.road_memory import RoadSegmentOut
from app.api.v1.users import get_current_user
from app.services.road_memory_engine import RoadMemoryEngine

router = APIRouter(prefix="/road-memory", tags=["Road Memory Engine"])

@router.get("", response_model=List[RoadSegmentOut])
async def list_road_memory_segments(
    db: AsyncSession = Depends(get_db)
):
    """
    Fetch all persistent spatial road segment memory records for quality heatmaps.
    """
    res = await db.execute(
        select(RoadSegmentMemory)
        .order_by(RoadSegmentMemory.confidence_score.desc(), RoadSegmentMemory.last_updated_at.desc())
    )
    return res.scalars().all()

@router.post("/ingest-trip/{trip_id}", status_code=status.HTTP_200_OK)
async def ingest_trip_into_road_memory(
    trip_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Executes the Road Memory Engine to segment trip telemetries and merge multi-trip observation data into PostGIS.
    """
    res = await db.execute(
        select(Trip)
        .options(selectinload(Trip.telemetries))
        .where(Trip.id == trip_id, Trip.user_id == current_user.id)
    )
    trip = res.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")

    merged_segments = await RoadMemoryEngine.process_and_merge_trip_telemetry(
        trip_id=trip.id,
        telemetries=trip.telemetries,
        db=db
    )

    return {
        "message": f"Successfully processed and merged trip into {len(merged_segments)} spatial road segments.",
        "segment_count": len(merged_segments)
    }
