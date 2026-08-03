import httpx
from typing import List, Dict, Any
from app.core.config import settings
from app.core.logger import logger

async def compute_ml_driver_score(telemetry_points: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Calls the AI ML microservice to compute driving performance metrics.
    """
    url = f"{settings.ML_SERVICE_URL}/api/v1/score-trip"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, json={"telemetry": telemetry_points})
            if response.status_code == 200:
                return response.json()
            else:
                logger.warning(f"ML Service returned status {response.status_code}: {response.text}")
    except Exception as e:
        logger.error(f"Failed to communicate with ML Service at {url}: {e}")
    
    # Fallback score if ML service is unreachable
    return {
        "overall_score": 88.5,
        "acceleration_score": 90.0,
        "braking_score": 85.0,
        "cornering_score": 92.0,
        "speed_compliance_score": 87.0,
        "risk_assessment": "Low Risk (Fallback)"
    }
