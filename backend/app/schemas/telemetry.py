from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TelemetryPointCreate(BaseModel):
    trip_id: str
    timestamp: Optional[datetime] = None
    latitude: float
    longitude: float
    speed_kmh: float = 0.0
    altitude: Optional[float] = 0.0
    heading: Optional[float] = 0.0
    accel_x: Optional[float] = 0.0
    accel_y: Optional[float] = 0.0
    accel_z: Optional[float] = 0.0

class TelemetryPointOut(BaseModel):
    id: str
    trip_id: str
    user_id: str
    timestamp: datetime
    latitude: float
    longitude: float
    speed_kmh: float
    altitude: float
    heading: float
    accel_x: float
    accel_y: float
    accel_z: float

    class Config:
        from_attributes = True

class TelemetryBatchUpload(BaseModel):
    trip_id: str
    points: list[TelemetryPointCreate]
