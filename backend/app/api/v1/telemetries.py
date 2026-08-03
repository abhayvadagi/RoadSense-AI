from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from geoalchemy2.shape import from_shape
from shapely.geometry import Point
from app.core.database import get_db
from app.db.models import User, Trip, TelemetryPoint
from app.schemas.telemetry import TelemetryPointCreate, TelemetryPointOut, TelemetryBatchUpload
from app.api.v1.users import get_current_user
from app.core.redis_client import get_redis

router = APIRouter(prefix="/telemetries", tags=["Telemetry"])

@router.post("", response_model=TelemetryPointOut, status_code=status.HTTP_201_CREATED)
async def record_telemetry_point(
    point_in: TelemetryPointCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify trip ownership
    res = await db.execute(select(Trip).where(Trip.id == point_in.trip_id, Trip.user_id == current_user.id))
    trip = res.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")

    # PostGIS geometry point (Longitude, Latitude)
    geom = from_shape(Point(point_in.longitude, point_in.latitude), srid=4326)

    pt = TelemetryPoint(
        trip_id=point_in.trip_id,
        user_id=current_user.id,
        timestamp=point_in.timestamp or datetime.now(timezone.utc),
        latitude=point_in.latitude,
        longitude=point_in.longitude,
        speed_kmh=point_in.speed_kmh,
        altitude=point_in.altitude or 0.0,
        heading=point_in.heading or 0.0,
        accel_x=point_in.accel_x or 0.0,
        accel_y=point_in.accel_y or 0.0,
        accel_z=point_in.accel_z or 0.0,
        location=geom
    )
    db.add(pt)
    await db.commit()
    await db.refresh(pt)

    # Publish live location to Redis for live map tracking
    redis = await get_redis()
    await redis.publish(
        f"user_live_gps:{current_user.id}",
        f"{point_in.latitude},{point_in.longitude},{point_in.speed_kmh}"
    )

    return pt

@router.post("/batch", status_code=status.HTTP_201_CREATED)
async def upload_telemetry_batch(
    batch_in: TelemetryBatchUpload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Offline trip recorder sync endpoint: accepts batch telemetry queue recorded while offline.
    """
    res = await db.execute(select(Trip).where(Trip.id == batch_in.trip_id, Trip.user_id == current_user.id))
    trip = res.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found for batch upload.")

    pt_objects = []
    for item in batch_in.points:
        geom = from_shape(Point(item.longitude, item.latitude), srid=4326)
        pt_objects.append(
            TelemetryPoint(
                trip_id=batch_in.trip_id,
                user_id=current_user.id,
                timestamp=item.timestamp or datetime.now(timezone.utc),
                latitude=item.latitude,
                longitude=item.longitude,
                speed_kmh=item.speed_kmh,
                altitude=item.altitude or 0.0,
                heading=item.heading or 0.0,
                accel_x=item.accel_x or 0.0,
                accel_y=item.accel_y or 0.0,
                accel_z=item.accel_z or 0.0,
                location=geom
            )
        )
    
    db.add_all(pt_objects)
    await db.commit()
    return {"message": f"Successfully synchronized {len(pt_objects)} offline telemetry points.", "count": len(pt_objects)}
