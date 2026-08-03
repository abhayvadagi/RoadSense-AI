from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.db.models import RoadSegmentMemory, Vehicle
from app.schemas.route import RouteRequest, RouteComparisonOut, RouteOptionOut
from app.services.route_optimizer import RouteOptimizerEngine

router = APIRouter(prefix="/routes", tags=["Personalized Route Optimizer Engine"])

@router.post("/optimize", response_model=RouteComparisonOut)
async def optimize_route(
    req: RouteRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Computes A* pathfinding routes optimized for Suspension Protection, Fastest Time, 
    Eco Fuel, VIP Comfort, or Balanced Smart profiles with custom AI edge costs.
    """
    # Fetch road segments from database
    res = await db.execute(select(RoadSegmentMemory))
    segments = res.scalars().all()

    # Fetch vehicle specs if vehicle_id is provided
    vehicle = None
    if req.vehicle_id:
        v_res = await db.execute(select(Vehicle).where(Vehicle.id == req.vehicle_id))
        vehicle = v_res.scalars().first()

    origin = (req.origin_latitude, req.origin_longitude)
    destination = (req.destination_latitude, req.destination_longitude)

    modes = ["suspension_saver", "fastest", "eco_fuel", "vip_comfort", "balanced"]
    route_options = []

    for m in modes:
        opt = RouteOptimizerEngine.optimize_route_astar(
            origin=origin,
            destination=destination,
            segments=segments,
            mode=m,
            vehicle=vehicle
        )
        route_options.append(RouteOptionOut(**opt))

    # Identify primary recommended route based on user preference
    pref_mode = req.preferred_mode or "balanced"
    recommended = next((r for r in route_options if r.mode == pref_mode), route_options[0])
    alternatives = [r for r in route_options if r.mode != recommended.mode]

    return RouteComparisonOut(
        recommended_route=recommended,
        alternative_routes=alternatives
    )
