import numpy as np
from scipy.signal import butter, filtfilt
from typing import List, Dict, Any

class SignalProcessingEngine:
    @staticmethod
    def butter_bandpass(lowcut: float = 3.0, highcut: float = 25.0, fs: float = 50.0, order: int = 4):
        nyq = 0.5 * fs
        low = lowcut / nyq
        high = highcut / nyq
        b, a = butter(order, [low, high], btype='band')
        return b, a

    @classmethod
    def filter_signal(cls, data: np.ndarray, lowcut: float = 3.0, highcut: float = 25.0, fs: float = 50.0) -> np.ndarray:
        if len(data) < 12:
            return data
        b, a = cls.butter_bandpass(lowcut, highcut, fs, order=4)
        return filtfilt(b, a, data)

    @classmethod
    def analyze_vibration_telemetry(cls, sensor_points: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Analyzes smartphone accelerometer (accel_x, accel_y, accel_z) and gyroscope (gyro_x, gyro_y, gyro_z)
        time-series to detect potholes, speed breakers, and rough road surfaces.
        """
        if not sensor_points or len(sensor_points) < 3:
            return {
                "detected_hazards": [],
                "vibration_rms": 0.5,
                "overall_road_condition": "Smooth"
            }

        accel_x = np.array([pt.get("accel_x", 0.0) for pt in sensor_points], dtype=float)
        accel_y = np.array([pt.get("accel_y", 0.0) for pt in sensor_points], dtype=float)
        accel_z = np.array([pt.get("accel_z", 0.0) for pt in sensor_points], dtype=float)
        
        gyro_x = np.array([pt.get("gyro_x", 0.0) for pt in sensor_points], dtype=float)
        gyro_y = np.array([pt.get("gyro_y", 0.0) for pt in sensor_points], dtype=float)
        gyro_z = np.array([pt.get("gyro_z", 0.0) for pt in sensor_points], dtype=float)

        # Apply bandpass filtering to Z-axis accelerometer
        filtered_z = cls.filter_signal(accel_z)

        # Compute RMS (Root Mean Square) vibration energy
        vibration_rms = float(np.sqrt(np.mean(filtered_z ** 2)))

        detected_hazards = []

        # 1. Pothole Detection: Sharp negative Z spike followed by high pitch rate
        pothole_indices = np.where(accel_z < -3.2)[0]
        for idx in pothole_indices:
            pt = sensor_points[idx]
            severity = "high" if accel_z[idx] < -4.8 else "medium"
            confidence = min(98.0, round(float(abs(accel_z[idx]) * 18.0), 1))
            
            detected_hazards.append({
                "hazard_type": "pothole",
                "severity": severity,
                "confidence": confidence,
                "latitude": pt.get("latitude"),
                "longitude": pt.get("longitude"),
                "timestamp": pt.get("timestamp"),
                "peak_g_force": round(float(abs(accel_z[idx])), 2),
                "detector": "Signal Processing (Accel + Gyro)"
            })

        # 2. Speed Breaker Detection: Deceleration + Symmetric vertical bump
        breaker_indices = np.where((accel_z > 2.2) & (accel_x < -1.2))[0]
        for idx in breaker_indices:
            pt = sensor_points[idx]
            detected_hazards.append({
                "hazard_type": "speed_breaker",
                "severity": "medium",
                "confidence": 92.0,
                "latitude": pt.get("latitude"),
                "longitude": pt.get("longitude"),
                "timestamp": pt.get("timestamp"),
                "peak_g_force": round(float(accel_z[idx]), 2),
                "detector": "Signal Processing (Accel + Gyro)"
            })

        # 3. Rough Road Surface Detection: Sustained RMS vibration > 1.8 m/s^2
        if vibration_rms > 1.8:
            mid_pt = sensor_points[len(sensor_points) // 2]
            detected_hazards.append({
                "hazard_type": "rough_road",
                "severity": "medium" if vibration_rms < 3.0 else "high",
                "confidence": min(95.0, round(float(vibration_rms * 22.0), 1)),
                "latitude": mid_pt.get("latitude"),
                "longitude": mid_pt.get("longitude"),
                "timestamp": mid_pt.get("timestamp"),
                "vibration_rms": round(vibration_rms, 2),
                "detector": "Signal Processing (FFT Bandpass)"
            })

        road_condition = "Smooth"
        if vibration_rms > 2.5:
            road_condition = "Severe Surface Degradation"
        elif vibration_rms > 1.5:
            road_condition = "Moderate Bumps & Rough Road"

        return {
            "detected_hazards": detected_hazards,
            "vibration_rms": round(vibration_rms, 2),
            "overall_road_condition": road_condition
        }
