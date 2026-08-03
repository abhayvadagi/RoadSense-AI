from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class VehicleCreate(BaseModel):
    make: str
    model: str
    year: int
    transmission: str # Automatic, Manual, CVT, Single-Speed
    tyre_size: str # e.g. 235/45 R18
    suspension_type: str # e.g. McPherson Strut, Double Wishbone, Air Suspension
    fuel_type: str # Gasoline, Electric, Hybrid, Diesel
    average_mileage: float # km/l or kWh/100km
    is_primary: Optional[bool] = False

class VehicleUpdate(BaseModel):
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    transmission: Optional[str] = None
    tyre_size: Optional[str] = None
    suspension_type: Optional[str] = None
    fuel_type: Optional[str] = None
    average_mileage: Optional[float] = None
    is_primary: Optional[bool] = None

class VehicleOut(BaseModel):
    id: str
    user_id: str
    make: str
    model: str
    year: int
    transmission: str
    tyre_size: str
    suspension_type: str
    fuel_type: str
    average_mileage: float
    is_primary: bool
    created_at: datetime

    class Config:
        from_attributes = True
