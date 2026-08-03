import math
from typing import List, Optional
from app.db.models import TelemetryPoint, Vehicle

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance in kilometers between two points on the earth.
    """
    R = 6371.0 # Earth radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2.0) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def calculate_trip_stats(points: List[TelemetryPoint], vehicle: Optional[Vehicle] = None) -> dict:
    if not points or len(points) < 2:
        return {
            "total_distance_km": 0.0,
            "duration_seconds": 0,
            "average_speed_kmh": 0.0,
            "max_speed_kmh": 0.0,
            "elevation_gain_m": 0.0,
            "elevation_loss_m": 0.0,
            "estimated_fuel_consumed_liters": 0.0,
            "battery_consumed_kwh": 0.0
        }

    # Sort points by timestamp
    sorted_pts = sorted(points, key=lambda p: p.timestamp)
    
    total_dist = 0.0
    max_speed = 0.0
    speeds = []
    elevation_gain = 0.0
    elevation_loss = 0.0

    for i in range(len(sorted_pts) - 1):
        p1 = sorted_pts[i]
        p2 = sorted_pts[i+1]
        
        # 1. Distance Calculation
        dist = haversine_distance(p1.latitude, p1.longitude, p2.latitude, p2.longitude)
        total_dist += dist
        
        # 2. Speed Tracking
        if p1.speed_kmh is not None:
            speeds.append(p1.speed_kmh)
            if p1.speed_kmh > max_speed:
                max_speed = p1.speed_kmh

        # 3. Elevation Change Tracking
        if p1.altitude is not None and p2.altitude is not None:
            alt_diff = p2.altitude - p1.altitude
            if alt_diff > 0:
                elevation_gain += alt_diff
            else:
                elevation_loss += abs(alt_diff)

    if sorted_pts[-1].speed_kmh is not None:
        speeds.append(sorted_pts[-1].speed_kmh)
        if sorted_pts[-1].speed_kmh > max_speed:
            max_speed = sorted_pts[-1].speed_kmh

    duration = int((sorted_pts[-1].timestamp - sorted_pts[0].timestamp).total_seconds())
    avg_speed = sum(speeds) / len(speeds) if speeds else (total_dist / (duration / 3600.0) if duration > 0 else 0.0)

    # 4. Fuel & Battery Consumption Estimation
    avg_mileage = vehicle.average_mileage if vehicle and vehicle.average_mileage > 0 else 15.0 # km/l or kWh/100km
    fuel_type = vehicle.fuel_type if vehicle else "Gasoline"

    # Base fuel needed
    if fuel_type == "Electric":
        # kWh for EV (kWh/100km)
        base_energy = (total_dist / 100.0) * avg_mileage
        # Elevation grade penalty: +15% per 1000m climb
        grade_penalty = 1.0 + (elevation_gain / 1000.0) * 0.15
        battery_consumed = round(base_energy * grade_penalty, 2)
        estimated_fuel = 0.0
    else:
        # Liters for ICE / Hybrid
        base_fuel = total_dist / avg_mileage
        grade_penalty = 1.0 + (elevation_gain / 1000.0) * 0.15
        estimated_fuel = round(base_fuel * grade_penalty, 2)
        battery_consumed = 0.0

    return {
        "total_distance_km": round(total_dist, 2),
        "duration_seconds": max(duration, 0),
        "average_speed_kmh": round(avg_speed, 1),
        "max_speed_kmh": round(max_speed, 1),
        "elevation_gain_m": round(elevation_gain, 1),
        "elevation_loss_m": round(elevation_loss, 1),
        "estimated_fuel_consumed_liters": estimated_fuel,
        "battery_consumed_kwh": battery_consumed
    }
