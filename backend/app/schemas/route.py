from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class RouteRequest(BaseModel):
    origin_latitude: float
    origin_longitude: float
    destination_latitude: float
    destination_longitude: float
    vehicle_id: Optional[str] = None
    preferred_mode: Optional[str] = "balanced" # suspension_saver, fastest, eco_fuel, vip_comfort, balanced

class RoutePointOut(BaseModel):
    latitude: float
    longitude: float
    speed_kmh: float

class RouteOptionOut(BaseModel):
    mode: str
    mode_title: str
    total_distance_km: float
    travel_time_minutes: float
    estimated_fuel_cost: float
    suspension_damage_risk: float
    passenger_discomfort_index: float
    path_points: List[RoutePointOut]

class RouteComparisonOut(BaseModel):
    recommended_route: RouteOptionOut
    alternative_routes: List[RouteOptionOut]
