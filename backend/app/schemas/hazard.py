from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class RoadHazardCreate(BaseModel):
    hazard_type: str # pothole, harsh_braking_zone, accident, congestion, slippery_road
    severity: Optional[str] = "medium" # low, medium, high, critical
    latitude: float
    longitude: float
    description: Optional[str] = None

class RoadHazardOut(BaseModel):
    id: str
    reported_by_user_id: Optional[str]
    hazard_type: str
    severity: str
    latitude: float
    longitude: float
    description: Optional[str]
    verified_count: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
