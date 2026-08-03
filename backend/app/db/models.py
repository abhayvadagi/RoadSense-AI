import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from geoalchemy2 import Geometry
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="driver")
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    email_verification_token = Column(String(255), nullable=True)
    reset_password_token = Column(String(255), nullable=True)
    reset_password_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    trips = relationship("Trip", back_populates="user", cascade="all, delete-orphan")
    hazards = relationship("RoadHazard", back_populates="reporter")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    vehicles = relationship("Vehicle", back_populates="user", cascade="all, delete-orphan")

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token = Column(String(512), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_revoked = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="refresh_tokens")

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    make = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    year = Column(Integer, nullable=False)
    transmission = Column(String(50), nullable=False, default="Automatic")
    tyre_size = Column(String(100), nullable=False, default="225/45 R17")
    suspension_type = Column(String(100), nullable=False, default="McPherson Strut")
    fuel_type = Column(String(50), nullable=False, default="Gasoline")
    average_mileage = Column(Float, nullable=False, default=15.0)
    is_primary = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="vehicles")

class RoadSegmentMemory(Base):
    __tablename__ = "road_segment_memories"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    segment_hash = Column(String(255), unique=True, nullable=False, index=True)
    segment_name = Column(String(255), nullable=True)
    start_latitude = Column(Float, nullable=False)
    start_longitude = Column(Float, nullable=False)
    end_latitude = Column(Float, nullable=False)
    end_longitude = Column(Float, nullable=False)
    
    # Road Intelligence Metrics
    pothole_count = Column(Integer, default=0)
    pothole_severity = Column(Float, default=0.0) # 0.0 to 10.0 scale
    speed_breaker_count = Column(Integer, default=0)
    speed_breaker_severity = Column(Float, default=0.0) # 0.0 to 10.0 scale
    road_smoothness_score = Column(Float, default=100.0) # 0 to 100 score (100 = smooth)
    vibration_score = Column(Float, default=0.0) # RMS vertical acceleration
    suspension_impact_score = Column(Float, default=0.0) # Peak G-force magnitude
    average_speed = Column(Float, default=0.0) # km/h
    traffic_delay = Column(Float, default=0.0) # seconds delay per km
    fuel_efficiency = Column(Float, default=15.0) # km/l or kWh/100km
    weather_impact = Column(String(50), default="clear") # clear, rainy, wet_slippery, icy
    confidence_score = Column(Float, default=1.0) # 1 to 100 confidence level
    sample_trip_count = Column(Integer, default=1)
    
    geometry = Column(Geometry(geometry_type="LINESTRING", srid=4326, spatial_index=True), nullable=True)
    last_updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class Trip(Base):
    __tablename__ = "trips"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    vehicle_id = Column(String(36), ForeignKey("vehicles.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(255), nullable=True)
    start_time = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    end_time = Column(DateTime(timezone=True), nullable=True)
    total_distance_km = Column(Float, default=0.0)
    duration_seconds = Column(Integer, default=0)
    average_speed_kmh = Column(Float, default=0.0)
    max_speed_kmh = Column(Float, default=0.0)
    elevation_gain_m = Column(Float, default=0.0)
    elevation_loss_m = Column(Float, default=0.0)
    estimated_fuel_consumed_liters = Column(Float, default=0.0)
    battery_consumed_kwh = Column(Float, default=0.0)
    sampling_interval_sec = Column(Integer, default=2)
    safety_score = Column(Float, default=100.0)
    fuel_efficiency_score = Column(Float, default=95.0)
    status = Column(String(50), default="recording")
    start_location_name = Column(String(255), nullable=True)
    end_location_name = Column(String(255), nullable=True)

    user = relationship("User", back_populates="trips")
    telemetries = relationship("TelemetryPoint", back_populates="trip", cascade="all, delete-orphan")
    scores = relationship("DriverScore", back_populates="trip", cascade="all, delete-orphan")

class TelemetryPoint(Base):
    __tablename__ = "telemetry_points"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    trip_id = Column(String(36), ForeignKey("trips.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    speed_kmh = Column(Float, default=0.0)
    altitude = Column(Float, default=0.0)
    heading = Column(Float, default=0.0)
    accel_x = Column(Float, default=0.0)
    accel_y = Column(Float, default=0.0)
    accel_z = Column(Float, default=0.0)
    location = Column(Geometry(geometry_type="POINT", srid=4326, spatial_index=True), nullable=True)

    trip = relationship("Trip", back_populates="telemetries")

class RoadHazard(Base):
    __tablename__ = "road_hazards"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    reported_by_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    hazard_type = Column(String(50), nullable=False)
    severity = Column(String(50), default="medium")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    description = Column(Text, nullable=True)
    verified_count = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)
    location = Column(Geometry(geometry_type="POINT", srid=4326, spatial_index=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    reporter = relationship("User", back_populates="hazards")

class DriverScore(Base):
    __tablename__ = "driver_scores"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    trip_id = Column(String(36), ForeignKey("trips.id", ondelete="CASCADE"), nullable=False, index=True)
    overall_score = Column(Float, default=100.0)
    acceleration_score = Column(Float, default=100.0)
    braking_score = Column(Float, default=100.0)
    cornering_score = Column(Float, default=100.0)
    speed_compliance_score = Column(Float, default=100.0)
    risk_assessment = Column(String(100), default="Low Risk")
    generated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    trip = relationship("Trip", back_populates="scores")
