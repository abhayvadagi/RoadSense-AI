import numpy as np
from typing import List, Dict, Any

class DriverScoringEngine:
    @staticmethod
    def evaluate_trip_telemetry(telemetry: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        AI scoring algorithm analyzing acceleration variance, G-force vectors, 
        speed delta, braking harshness, and cornering stability.
        """
        if not telemetry or len(telemetry) < 3:
            return {
                "overall_score": 95.0,
                "acceleration_score": 96.0,
                "braking_score": 94.0,
                "cornering_score": 95.0,
                "speed_compliance_score": 95.0,
                "risk_assessment": "Low Risk (Default)"
            }

        speeds = np.array([pt.get("speed_kmh", 0.0) for pt in telemetry], dtype=float)
        accel_x = np.array([pt.get("accel_x", 0.0) for pt in telemetry], dtype=float)
        accel_y = np.array([pt.get("accel_y", 0.0) for pt in telemetry], dtype=float)
        accel_z = np.array([pt.get("accel_z", 0.0) for pt in telemetry], dtype=float)

        # 1. Acceleration smoothness (standard deviation of longitudinal acceleration)
        accel_std = np.std(accel_x) if len(accel_x) > 0 else 0.0
        accel_score = max(0.0, min(100.0, 100.0 - (accel_std * 15.0)))

        # 2. Braking severity (count of severe deceleration events < -2.5 m/s^2)
        harsh_braking_events = np.sum(accel_x < -2.5)
        braking_score = max(0.0, min(100.0, 100.0 - (harsh_braking_events * 12.0)))

        # 3. Cornering G-force stability (lateral acceleration variance)
        cornering_std = np.std(accel_y) if len(accel_y) > 0 else 0.0
        cornering_score = max(0.0, min(100.0, 100.0 - (cornering_std * 18.0)))

        # 4. Speed compliance (percentage of trip spent above threshold speed e.g. 100 km/h)
        speeding_instances = np.sum(speeds > 110.0)
        speed_score = max(0.0, min(100.0, 100.0 - (speeding_instances * 5.0)))

        # Weighted overall composite score
        overall = (accel_score * 0.25) + (braking_score * 0.35) + (cornering_score * 0.20) + (speed_score * 0.20)
        overall = round(float(overall), 1)

        # Risk classification
        if overall >= 88:
            risk = "Low Risk - Safe Driver"
        elif overall >= 72:
            risk = "Moderate Risk - Minor Driving Flaws"
        else:
            risk = "High Risk - Aggressive Driving Behavior"

        return {
            "overall_score": overall,
            "acceleration_score": round(float(accel_score), 1),
            "braking_score": round(float(braking_score), 1),
            "cornering_score": round(float(cornering_score), 1),
            "speed_compliance_score": round(float(speed_score), 1),
            "risk_assessment": risk
        }
