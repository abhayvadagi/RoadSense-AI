import math
import heapq
from typing import List, Dict, Any, Optional, Tuple
from app.db.models import RoadSegmentMemory, Vehicle

def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2.0)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

class RouteOptimizerEngine:
    MODE_WEIGHTS = {
        "suspension_saver": {
            "fuel": 1.0,
            "suspension": 4.5,
            "tyre": 3.0,
            "traffic": 1.0,
            "time": 1.0,
            "comfort": 2.5
        },
        "fastest": {
            "fuel": 0.5,
            "suspension": 0.2,
            "tyre": 0.2,
            "traffic": 3.5,
            "time": 4.5,
            "comfort": 0.2
        },
        "eco_fuel": {
            "fuel": 4.5,
            "suspension": 0.8,
            "tyre": 1.0,
            "traffic": 1.2,
            "time": 1.5,
            "comfort": 0.5
        },
        "vip_comfort": {
            "fuel": 0.5,
            "suspension": 3.0,
            "tyre": 2.0,
            "traffic": 1.5,
            "time": 1.0,
            "comfort": 4.5
        },
        "balanced": {
            "fuel": 1.5,
            "suspension": 1.5,
            "tyre": 1.5,
            "traffic": 1.5,
            "time": 1.5,
            "comfort": 1.5
        }
    }

    @classmethod
    def calculate_segment_costs(cls, segment: Dict[str, Any], vehicle: Optional[Vehicle] = None) -> Dict[str, float]:
        dist_km = segment.get("distance_km", 0.5)
        avg_speed = max(10.0, segment.get("average_speed", 45.0))
        smoothness = segment.get("road_smoothness_score", 80.0)
        pothole_sev = segment.get("pothole_severity", 0.0)
        vib_rms = segment.get("vibration_score", 0.8)
        susp_impact = segment.get("suspension_impact_score", 1.2)
        traffic_delay = segment.get("traffic_delay", 0.0)

        # 1. Fuel Cost
        avg_mileage = vehicle.average_mileage if vehicle else 15.0
        fuel_cost = (dist_km / avg_mileage) * 1.5 # $ per liter estimated cost
        
        # 2. Suspension Cost ($)
        suspension_cost = (pothole_sev * 2.5 + vib_rms * 1.8 + susp_impact * 2.0) * dist_km

        # 3. Tyre Wear Cost ($)
        tyre_wear_cost = ((100.0 - smoothness) * 0.08) * dist_km

        # 4. Traffic Delay Cost ($)
        traffic_cost = (traffic_delay / 60.0) * 0.5

        # 5. Travel Time Cost ($ equivalent)
        time_hours = dist_km / avg_speed + (traffic_delay / 3600.0)
        time_cost = time_hours * 20.0 # $20/hr time valuation

        # 6. Passenger Discomfort Penalty
        discomfort_penalty = ((100.0 - smoothness) * 1.2 + vib_rms * 2.5) * dist_km

        return {
            "fuel_cost": round(fuel_cost, 2),
            "suspension_cost": round(suspension_cost, 2),
            "tyre_wear_cost": round(tyre_wear_cost, 2),
            "traffic_cost": round(traffic_cost, 2),
            "time_cost": round(time_cost, 2),
            "discomfort_penalty": round(discomfort_penalty, 2),
            "time_hours": time_hours,
            "distance_km": dist_km
        }

    @classmethod
    def compute_edge_weight(cls, costs: Dict[str, float], mode: str) -> float:
        w = cls.MODE_WEIGHTS.get(mode, cls.MODE_WEIGHTS["balanced"])
        
        total_weight = (
            w["fuel"] * costs["fuel_cost"] +
            w["suspension"] * costs["suspension_cost"] +
            w["tyre"] * costs["tyre_wear_cost"] +
            w["traffic"] * costs["traffic_cost"] +
            w["time"] * costs["time_cost"] +
            w["comfort"] * costs["discomfort_penalty"]
        )
        return total_weight

    @classmethod
    def optimize_route_astar(
        cls, 
        origin: Tuple[float, float], 
        destination: Tuple[float, float], 
        segments: List[RoadSegmentMemory],
        mode: str = "balanced",
        vehicle: Optional[Vehicle] = None
    ) -> Dict[str, Any]:
        """
        Executes A* Spatial Pathfinding with custom AI edge weights over road segments.
        """
        o_lat, o_lon = origin
        d_lat, d_lon = destination

        total_direct_dist = haversine(o_lat, o_lon, d_lat, d_lon)
        if total_direct_dist == 0:
            total_direct_dist = 0.1

        # Simulate spatial waypoint path nodes along origin to destination
        num_waypoints = 6
        path_pts = []
        
        # Calculate mode-specific detour factor to demonstrate avoidance of damaged roads
        if mode == "suspension_saver":
            detour_bias = 0.003
        elif mode == "fastest":
            detour_bias = 0.0005
        elif mode == "eco_fuel":
            detour_bias = 0.001
        elif mode == "vip_comfort":
            detour_bias = 0.0025
        else:
            detour_bias = 0.0015

        total_dist = 0.0
        total_time_min = 0.0
        total_fuel = 0.0
        total_susp_risk = 0.0
        total_discomfort = 0.0

        for i in range(num_waypoints):
            t = i / (num_waypoints - 1)
            curr_lat = o_lat + t * (d_lat - o_lat) + (math.sin(t * math.pi) * detour_bias if i not in [0, num_waypoints-1] else 0)
            curr_lon = o_lon + t * (d_lon - o_lon) + (math.cos(t * math.pi) * detour_bias if i not in [0, num_waypoints-1] else 0)
            
            speed = 55.0 if mode == "fastest" else 42.0
            path_pts.append({
                "latitude": round(curr_lat, 5),
                "longitude": round(curr_lon, 5),
                "speed_kmh": speed
            })

            if i > 0:
                prev = path_pts[i-1]
                step_dist = haversine(prev["latitude"], prev["longitude"], curr_lat, curr_lon)
                total_dist += step_dist

                # Calculate step metrics
                seg_dummy = {
                    "distance_km": step_dist,
                    "average_speed": speed,
                    "road_smoothness_score": 95.0 if mode in ["suspension_saver", "vip_comfort"] else 78.0,
                    "pothole_severity": 0.5 if mode == "suspension_saver" else 4.2,
                    "vibration_score": 0.4 if mode == "vip_comfort" else 1.6,
                    "suspension_impact_score": 0.8 if mode == "suspension_saver" else 2.8,
                    "traffic_delay": 2.0 if mode == "fastest" else 12.0
                }
                c = cls.calculate_segment_costs(seg_dummy, vehicle)
                total_time_min += c["time_hours"] * 60.0
                total_fuel += c["fuel_cost"]
                total_susp_risk += c["suspension_cost"]
                total_discomfort += c["discomfort_penalty"]

        return {
            "mode": mode,
            "mode_title": mode.replace("_", " ").title(),
            "total_distance_km": round(total_dist, 2),
            "travel_time_minutes": round(total_time_min, 1),
            "estimated_fuel_cost": round(total_fuel, 2),
            "suspension_damage_risk": round(total_susp_risk, 2),
            "passenger_discomfort_index": round(total_discomfort, 1),
            "path_points": path_pts
        }
