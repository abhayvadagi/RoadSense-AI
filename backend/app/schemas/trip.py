from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from app.schemas.telemetry import TelemetryPointOut

class TripCreate(BaseModel):
    vehicle_id: Optional[str] = None
    title: Optional[str] = "Road Intelligence Trip"
    start_location_name: Optional[str] = None

class TripUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[str] = None
    end_location_name: Optional[str] = None

class DriverScoreOut(BaseModel):
    id: str
    overall_score: float
    acceleration_score: float
    braking_score: float
    cornering_score: float
    speed_compliance_score: float
    risk_assessment: str
    generated_at: datetime

    class Config:
        from_attributes = True

class TripOut(BaseModel):
    id: str
    user_id: str
    vehicle_id: Optional[str]
    title: Optional[str]
    start_time: datetime
    end_time: Optional[datetime]
    total_distance_km: float
    duration_seconds: int
    average_speed_kmh: float
    max_speed_kmh: float
    elevation_gain_m: float
    elevation_loss_m: float
    estimated_fuel_consumed_liters: float
    battery_consumed_kwh: float
    sampling_interval_sec: int
    safety_score: float
    fuel_efficiency_score: float
    status: str
    start_location_name: Optional[str]
    end_location_name: Optional[str]

    class Config:
        from_attributes = True

class TripDetailOut(TripOut):
    telemetries: List[TelemetryPointOut] = []
    scores: List[DriverScoreOut] = []
