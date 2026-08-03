import numpy as np
from typing import List, Dict, Any
from sklearn.ensemble import IsolationForest

class IsolationForestAnomalyDetector:
    _instance = None

    def __init__(self):
        self.model = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
        # Fit baseline model with synthetic normal telemetry range
        dummy_telemetry = np.random.normal(loc=[45.0, 0.0, 0.0, 9.8], scale=[10.0, 0.5, 0.5, 0.8], size=(100, 4))
        self.model.fit(dummy_telemetry)

    @classmethod
    def get_detector(cls):
        if cls._instance is None:
            cls._instance = IsolationForestAnomalyDetector()
        return cls._instance

    def detect_telemetry_anomalies(self, telemetry_points: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Executes Isolation Forest inference to detect abnormal telemetry spikes.
        """
        if not telemetry_points or len(telemetry_points) < 3:
            return {
                "anomaly_detected": False,
                "anomaly_score": 0.05,
                "anomalous_points_count": 0,
                "detector": "Isolation Forest Anomaly Model"
            }

        features = []
        for pt in telemetry_points:
            sp = float(pt.get("speed_kmh", 0.0))
            ax = float(pt.get("accel_x", 0.0))
            ay = float(pt.get("accel_y", 0.0))
            az = float(pt.get("accel_z", 0.0))
            features.append([sp, ax, ay, az])

        X = np.array(features, dtype=float)
        
        # Predict (-1 for anomaly, 1 for normal)
        predictions = self.model.predict(X)
        anomaly_scores = self.model.decision_function(X)

        anomalous_count = int(np.sum(predictions == -1))
        avg_anomaly_score = float(np.mean(anomaly_scores))
        
        # Map decision function to 0-100 anomaly percentage
        anomaly_percentage = round(float(max(0.0, min(100.0, (0.5 - avg_anomaly_score) * 100.0))), 1)

        return {
            "anomaly_detected": anomalous_count > 0,
            "anomaly_score": anomaly_percentage,
            "anomalous_points_count": anomalous_count,
            "total_points_analyzed": len(telemetry_points),
            "detector": "Isolation Forest Unsupervised Model"
        }
