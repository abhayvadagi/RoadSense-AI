from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.models.driver_scoring import DriverScoringEngine
from app.models.hazard_detection import HazardDetectionModel
from app.models.signal_processor import SignalProcessingEngine
from app.models.fusion_engine import MultiModalSensorFusionEngine
from app.models.lstm_time_series import LSTMForecastingEngine
from app.models.xgboost_maintenance import XGBoostMaintenanceEngine
from app.models.isolation_forest_anomaly import IsolationForestAnomalyDetector

app = FastAPI(
    title="RoadSense AI - ML Microservice",
    description="Machine Learning service for driver safety evaluation, signal processing, PyTorch LSTM time-series forecasting, XGBoost predictive maintenance, and Isolation Forest anomaly detection.",
    version="1.0.0"
)

class TelemetryPayload(BaseModel):
    telemetry: List[Dict[str, Any]]
    dashcam_base64_image: Optional[str] = None
    mileage_km: Optional[float] = 18500.0

@app.get("/", tags=["Health"])
def health_check():
    return {"service": "DriveMemory AI ML Service", "status": "active"}

@app.post("/api/v1/score-trip", tags=["Driver Performance Inference"])
def score_trip(payload: TelemetryPayload):
    try:
        results = DriverScoringEngine.evaluate_trip_telemetry(payload.telemetry)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ML Scoring computation error: {str(e)}")

@app.post("/api/v1/detect-hazards", tags=["Single Signal Anomaly Inference"])
def detect_hazards(payload: TelemetryPayload):
    try:
        hazards = HazardDetectionModel.detect_anomalies(payload.telemetry)
        return {"detected_hazards": hazards, "total": len(hazards)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Hazard detection error: {str(e)}")

@app.post("/api/v1/detect-damage-multimodal", tags=["Multi-Modal AI Road Damage System"])
def detect_road_damage_multimodal(payload: TelemetryPayload):
    try:
        results = MultiModalSensorFusionEngine.fuse_telemetry_and_vision(
            sensor_points=payload.telemetry,
            base64_image=payload.dashcam_base64_image
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Multi-modal detection error: {str(e)}")

@app.post("/api/v1/predict-vehicle-health", tags=["Predictive Machine Learning Engine"])
def predict_vehicle_health(payload: TelemetryPayload):
    """
    Executes PyTorch LSTM (time-series forecasting), XGBoost (RUL & maintenance classifier), 
    and Isolation Forest (telemetry anomaly detector).
    """
    try:
        # 1. PyTorch LSTM Time-Series Forecasts
        lstm_eng = LSTMForecastingEngine.get_engine()
        lstm_res = lstm_eng.predict_component_degradation(payload.telemetry)

        # 2. Isolation Forest Anomaly Detection
        iso_eng = IsolationForestAnomalyDetector.get_detector()
        iso_res = iso_eng.detect_telemetry_anomalies(payload.telemetry)

        # 3. XGBoost Maintenance & RUL Classifier
        xgb_eng = XGBoostMaintenanceEngine.get_engine()
        xgb_res = xgb_eng.predict_maintenance(
            suspension_wear=lstm_res["suspension_wear_percentage"],
            shock_degradation=lstm_res["shock_absorber_degradation"],
            tyre_wear=lstm_res["tyre_wear_percentage"],
            vibration_rms=1.45,
            mileage_km=payload.mileage_km or 18500.0
        )

        return {
            "lstm_degradation_forecasts": lstm_res,
            "xgboost_maintenance": xgb_res,
            "isolation_forest_anomalies": iso_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Predictive ML engine error: {str(e)}")
