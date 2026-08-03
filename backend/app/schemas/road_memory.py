from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class RoadSegmentOut(BaseModel):
    id: str
    segment_hash: str
    segment_name: Optional[str]
    start_latitude: float
    start_longitude: float
    end_latitude: float
    end_longitude: float
    pothole_count: int
    pothole_severity: float
    speed_breaker_count: int
    speed_breaker_severity: float
    road_smoothness_score: float
    vibration_score: float
    suspension_impact_score: float
    average_speed: float
    traffic_delay: float
    fuel_efficiency: float
    weather_impact: str
    confidence_score: float
    sample_trip_count: int
    last_updated_at: datetime

    class Config:
        from_attributes = True

class RoadMemoryQuery(BaseModel):
    min_lat: Optional[float] = None
    min_lon: Optional[float] = None
    max_lat: Optional[float] = None
    max_lon: Optional[float] = None
