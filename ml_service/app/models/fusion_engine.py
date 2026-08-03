from typing import List, Dict, Any, Optional
from app.models.signal_processor import SignalProcessingEngine
from app.models.vision_detector import VisionDamageDetector

class MultiModalSensorFusionEngine:
    @staticmethod
    def fuse_telemetry_and_vision(
        sensor_points: List[Dict[str, Any]], 
        base64_image: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Combines Smartphone Accelerometer + Gyroscope + GPS signal processing results 
        with optional Dashcam Image CNN predictions.
        """
        # 1. Vibration & Gyroscope Signal Analysis
        signal_res = SignalProcessingEngine.analyze_vibration_telemetry(sensor_points)
        vibration_hazards = signal_res.get("detected_hazards", [])
        vibration_rms = signal_res.get("vibration_rms", 0.5)

        # 2. Vision Prediction (if dashcam image is provided)
        vision_res = None
        if base64_image:
            detector = VisionDamageDetector.get_detector()
            vision_res = detector.predict_base64_image(base64_image)

        fused_hazards = list(vibration_hazards)

        # 3. Fuse Vision Predictions with Signal Anomalies
        if vision_res and vision_res.get("image_processed"):
            v_class = vision_res.get("detected_class")
            v_conf = vision_res.get("confidence", 0.0)

            if v_class != "none" and v_conf >= 50.0:
                # Check if vibration signal also detected a hazard
                matching_vib = next((h for h in vibration_hazards if h["hazard_type"] == v_class), None)

                if matching_vib:
                    # Multi-modal agreement boost!
                    fused_conf = min(99.9, round(0.55 * v_conf + 0.45 * matching_vib["confidence"] + 10.0, 1))
                    matching_vib["confidence"] = fused_conf
                    matching_vib["detector"] = "Multi-Modal Sensor Fusion (Vision + Signal)"
                    matching_vib["severity"] = "critical" if fused_conf > 92.0 else matching_vib["severity"]
                else:
                    # Vision-only hazard (e.g. road cracks or waterlogging that have low physical vibration impact)
                    mid_pt = sensor_points[len(sensor_points) // 2] if sensor_points else {}
                    fused_hazards.append({
                        "hazard_type": v_class,
                        "severity": "high" if v_class in ["waterlogging", "road_crack"] else "medium",
                        "confidence": v_conf,
                        "latitude": mid_pt.get("latitude", 37.7749),
                        "longitude": mid_pt.get("longitude", -122.4194),
                        "timestamp": mid_pt.get("timestamp"),
                        "detector": "Computer Vision Dashcam Model"
                    })

        return {
            "fused_hazards": fused_hazards,
            "total_detected": len(fused_hazards),
            "vibration_rms": vibration_rms,
            "overall_road_condition": signal_res.get("overall_road_condition", "Smooth"),
            "vision_analysis": vision_res
        }
