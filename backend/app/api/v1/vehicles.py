from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.db.models import User, Vehicle
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleOut
from app.api.v1.users import get_current_user

router = APIRouter(prefix="/vehicles", tags=["Vehicle Garage"])

@router.get("", response_model=List[VehicleOut])
async def list_user_vehicles(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Vehicle)
        .where(Vehicle.user_id == current_user.id)
        .order_by(Vehicle.is_primary.desc(), Vehicle.created_at.desc())
    )
    return res.scalars().all()

@router.post("", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
async def register_vehicle(
    vehicle_in: VehicleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if user already has vehicles
    existing_res = await db.execute(select(Vehicle).where(Vehicle.user_id == current_user.id))
    user_vehicles = existing_res.scalars().all()

    # If this is user's first vehicle or explicitly marked primary, reset existing primary flags
    is_primary = vehicle_in.is_primary or len(user_vehicles) == 0
    if is_primary:
        for v in user_vehicles:
            v.is_primary = False

    new_vehicle = Vehicle(
        user_id=current_user.id,
        make=vehicle_in.make,
        model=vehicle_in.model,
        year=vehicle_in.year,
        transmission=vehicle_in.transmission,
        tyre_size=vehicle_in.tyre_size,
        suspension_type=vehicle_in.suspension_type,
        fuel_type=vehicle_in.fuel_type,
        average_mileage=vehicle_in.average_mileage,
        is_primary=is_primary
    )
    db.add(new_vehicle)
    await db.commit()
    await db.refresh(new_vehicle)
    return new_vehicle

@router.get("/{vehicle_id}", response_model=VehicleOut)
async def get_vehicle_details(
    vehicle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.user_id == current_user.id)
    )
    vehicle = res.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found in user garage.")
    return vehicle

@router.put("/{vehicle_id}", response_model=VehicleOut)
async def update_vehicle(
    vehicle_id: str,
    vehicle_update: VehicleUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.user_id == current_user.id)
    )
    vehicle = res.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    for field, value in vehicle_update.dict(exclude_unset=True).items():
        setattr(vehicle, field, value)

    await db.commit()
    await db.refresh(vehicle)
    return vehicle

@router.post("/{vehicle_id}/set-primary", response_model=VehicleOut)
async def set_primary_vehicle(
    vehicle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(select(Vehicle).where(Vehicle.user_id == current_user.id))
    user_vehicles = res.scalars().all()
    
    target_v = None
    for v in user_vehicles:
        if v.id == vehicle_id:
            v.is_primary = True
            target_v = v
        else:
            v.is_primary = False

    if not target_v:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    await db.commit()
    await db.refresh(target_v)
    return target_v

@router.delete("/{vehicle_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vehicle(
    vehicle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.user_id == current_user.id)
    )
    vehicle = res.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    await db.delete(vehicle)
    await db.commit()
    return None
