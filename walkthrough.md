# RoadSense AI - System Walkthrough & Feature Summary

This document summarizes the complete **RoadSense AI** platform capabilities, architecture, and live production features.

---

## 🚗 Core Modules Implemented

### 1. Persistent Road Memory Engine
- **PostGIS Spatial Database**: Stores 13 telemetry attributes per spatial road segment (`pothole_count`, `pothole_severity`, `speed_breaker_count`, `speed_breaker_severity`, `road_smoothness_score`, `vibration_score` RMS, `suspension_impact_score` peak G-force, `average_speed`, `traffic_delay`, `fuel_efficiency`, `weather_impact`, `confidence_score`, `last_updated_at`).
- **Weighted Moving Average Merge Algorithm**: Aggregates multi-trip telemetry into persistent PostGIS road segment memories ($w_{\text{old}} = \frac{N}{N+1}$, $w_{\text{new}} = \frac{1}{N+1}$).
- **Interactive Quality Heatmap**: Color-coded Leaflet overlay mapping road smoothness scores.

---

### 2. AI Road Damage Detection System
- **Signal Processing Engine**: 4th order Butterworth bandpass filter ($3-25\text{ Hz}$) and Fast Fourier Transform (FFT) analysis on smartphone accelerometer ($a_x, a_y, a_z$) and gyroscope ($\omega_x, \omega_y, \omega_z$) time-series.
- **PyTorch CNN Vision Model**: Classifies dashcam images into 5 categories: `pothole`, `speed_breaker`, `rough_road`, `road_crack`, and `waterlogging`.
- **Multi-Modal Sensor Fusion**: Combines vision confidence and vibration signal confidence.
- **AI Inspector Lab**: Live UI modal for uploading dashcam images and testing multi-sensor telemetry inference.

---

### 3. Personalized Route Optimization Engine
- **A* Pathfinding Algorithm**: Multi-objective path search over spatial road graph using Haversine distance heuristic function $h(n)$.
- **Custom AI Edge Cost Matrix**: Edge weights calculated across fuel, suspension, tyre wear, traffic delay, travel time, and passenger comfort.
- **5 Driving Modes**: Suspension Protection, Fastest Time, Eco Fuel, VIP Comfort, Balanced Smart.

---

### 4. Machine Learning Prediction Engine
- **PyTorch LSTM Time-Series Predictor**: Sequence neural network forecasting component degradation (`suspension_wear_percentage`, `shock_absorber_degradation`, `tyre_wear_percentage`, `fuel_consumption_forecast`, `road_deterioration_rate`, `pothole_growth_rate`).
- **XGBoost Maintenance Engine**: Predicts Remaining Useful Life (RUL in km) and classifies maintenance recommendations.
- **Isolation Forest Anomaly Detector**: Detects telemetry spikes, abnormal G-forces, and sensor noise.

---

## 🌐 Production Deployment Status

- **Web Application**: [https://aipowercarmonitor.vercel.app](https://aipowercarmonitor.vercel.app)
- **Deployment Platform**: Vercel
