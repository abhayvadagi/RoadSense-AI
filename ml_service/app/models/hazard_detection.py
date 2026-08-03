import numpy as np
from typing import List, Dict, Any

class HazardDetectionModel:
    @staticmethod
    def detect_anomalies(telemetry: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Detects road surface anomalies (e.g. potholes, extreme bumps) using 
        z-axis vertical acceleration spikes (accel_z > 3.5 m/s^2 or < -3.5 m/s^2).
        """
        anomalies = []
        for index, pt in enumerate(telemetry):
            accel_z = abs(pt.get("accel_z", 0.0))
            if accel_z > 3.2:
                anomalies.append({
                    "hazard_type": "pothole",
                    "severity": "high" if accel_z > 5.0 else "medium",
                    "latitude": pt.get("latitude"),
                    "longitude": pt.get("longitude"),
                    "timestamp": pt.get("timestamp"),
                    "detected_g_force": round(accel_z, 2)
                })
        return anomalies
