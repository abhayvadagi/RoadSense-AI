from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.db.models import User, Trip, TelemetryPoint, DriverScore, Vehicle
from app.schemas.trip import TripCreate, TripOut, TripDetailOut, TripUpdate
from app.api.v1.users import get_current_user
from app.services.trip_service import calculate_trip_stats
from app.services.ml_client import compute_ml_driver_score

router = APIRouter(prefix="/trips", tags=["Trips"])

@router.post("", response_model=TripOut, status_code=status.HTTP_201_CREATED)
async def create_trip(
    trip_in: TripCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    vehicle_id = trip_in.vehicle_id
    if not vehicle_id:
        # Find user's primary vehicle
        v_res = await db.execute(
            select(Vehicle).where(Vehicle.user_id == current_user.id, Vehicle.is_primary == True)
        )
        primary_v = v_res.scalars().first()
        if primary_v:
            vehicle_id = primary_v.id

    new_trip = Trip(
        user_id=current_user.id,
        vehicle_id=vehicle_id,
        title=trip_in.title or "Road Intelligence Trip",
        start_location_name=trip_in.start_location_name or "Starting Point",
        status="recording"
    )
    db.add(new_trip)
    await db.commit()
    await db.refresh(new_trip)
    return new_trip

@router.get("", response_model=List[TripOut])
async def list_user_trips(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Trip)
        .where(Trip.user_id == current_user.id)
        .order_by(Trip.start_time.desc())
    )
    return result.scalars().all()

@router.get("/{trip_id}", response_model=TripDetailOut)
async def get_trip_detail(
    trip_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Trip)
        .options(selectinload(Trip.telemetries), selectinload(Trip.scores))
        .where(Trip.id == trip_id, Trip.user_id == current_user.id)
    )
    trip = result.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return trip

@router.post("/{trip_id}/end", response_model=TripDetailOut)
async def end_trip(
    trip_id: str,
    end_data: TripUpdate = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Trip)
        .options(selectinload(Trip.telemetries), selectinload(Trip.scores))
        .where(Trip.id == trip_id, Trip.user_id == current_user.id)
    )
    trip = result.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")

    # Fetch vehicle specs if available
    vehicle = None
    if trip.vehicle_id:
        v_res = await db.execute(select(Vehicle).where(Vehicle.id == trip.vehicle_id))
        vehicle = v_res.scalars().first()

    trip.end_time = datetime.now(timezone.utc)
    trip.status = "completed"
    if end_data and end_data.end_location_name:
        trip.end_location_name = end_data.end_location_name

    # Calculate statistics from telemetry points (Distance, Duration, Speed, Elevation, Fuel)
    stats = calculate_trip_stats(trip.telemetries, vehicle=vehicle)
    trip.total_distance_km = stats["total_distance_km"]
    trip.duration_seconds = stats["duration_seconds"]
    trip.average_speed_kmh = stats["average_speed_kmh"]
    trip.max_speed_kmh = stats["max_speed_kmh"]
    trip.elevation_gain_m = stats["elevation_gain_m"]
    trip.elevation_loss_m = stats["elevation_loss_m"]
    trip.estimated_fuel_consumed_liters = stats["estimated_fuel_consumed_liters"]
    trip.battery_consumed_kwh = stats["battery_consumed_kwh"]

    # Trigger ML Service to score driver performance
    telemetry_dicts = [
        {
            "timestamp": pt.timestamp.isoformat(),
            "speed_kmh": pt.speed_kmh,
            "accel_x": pt.accel_x,
            "accel_y": pt.accel_y,
            "accel_z": pt.accel_z
        }
        for pt in trip.telemetries
    ]
    
    score_res = await compute_ml_driver_score(telemetry_dicts)
    trip.safety_score = score_res.get("overall_score", 90.0)

    score_record = DriverScore(
        user_id=current_user.id,
        trip_id=trip.id,
        overall_score=score_res.get("overall_score", 90.0),
        acceleration_score=score_res.get("acceleration_score", 92.0),
        braking_score=score_res.get("braking_score", 88.0),
        cornering_score=score_res.get("cornering_score", 90.0),
        speed_compliance_score=score_res.get("speed_compliance_score", 89.0),
        risk_assessment=score_res.get("risk_assessment", "Low Risk")
    )
    db.add(score_record)

    await db.commit()
    await db.refresh(trip)
    return trip
