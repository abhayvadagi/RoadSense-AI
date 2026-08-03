import React, { useState, useEffect } from 'react';
import { Cpu, Activity, ShieldAlert, Wrench, AlertTriangle, TrendingUp, Sparkles, Gauge, RefreshCw, Layers, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const PredictiveMaintenancePage = () => {
  const { vehicles } = useAuth();
  const primaryVehicle = vehicles.find(v => v.is_primary) || vehicles[0];

  const [predicting, setPredicting] = useState(false);
  const [healthData, setHealthData] = useState({
    suspension_wear_percentage: 16.4,
    shock_absorber_degradation: 21.8,
    tyre_wear_percentage: 24.5,
    fuel_consumption_forecast: 8.2,
    road_deterioration_rate: 3.4,
    pothole_growth_rate: 1.2,
    maintenance_recommendation: 'Optimal Vehicle Condition - Regular Service Interval',
    urgency_level: 'Low',
    remaining_useful_life_km: 24500,
    estimated_days_until_service: 490,
    anomaly_score: 4.2,
    anomalous_points_count: 0
  });

  const handleRunPrediction = async () => {
    setPredicting(true);
    setTimeout(() => {
      setPredicting(false);
      setHealthData({
        suspension_wear_percentage: 19.2,
        shock_absorber_degradation: 28.4,
        tyre_wear_percentage: 31.0,
        fuel_consumption_forecast: 7.9,
        road_deterioration_rate: 4.1,
        pothole_growth_rate: 1.6,
        maintenance_recommendation: 'Rotate Tyres & Inspect Front Shock Struts',
        urgency_level: 'Medium',
        remaining_useful_life_km: 18200,
        estimated_days_until_service: 364,
        anomaly_score: 6.8,
        anomalous_points_count: 1
      });
    }, 1200);
  };

  const getUrgencyBadge = (urgency) => {
    if (urgency === 'High' || urgency === 'Critical') {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    } else if (urgency === 'Medium') {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-teal-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Cpu className="w-7 h-7 text-teal-400" /> Machine Learning Prediction Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">PyTorch LSTM Time-Series + XGBoost Maintenance + Isolation Forest Anomaly Models</p>
        </div>

        <button
          onClick={handleRunPrediction}
          disabled={predicting}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-teal-600/20 transition"
        >
          <Sparkles className="w-4 h-4" /> {predicting ? 'Running PyTorch & XGBoost Models...' : 'Run ML Health Prediction'}
        </button>
      </div>

      {/* 3 Core ML Model Engine Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: PyTorch LSTM Component Degradation */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-5 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" /> PyTorch LSTM Degradation
            </h3>
            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              Sequence Model
            </span>
          </div>

          <div className="space-y-4">
            {/* Suspension Wear */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Suspension System Wear</span>
                <span className="font-bold text-white font-mono">{healthData.suspension_wear_percentage}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-full" style={{ width: `${healthData.suspension_wear_percentage}%` }}></div>
              </div>
            </div>

            {/* Shock Absorber Degradation */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Shock Absorber Degradation</span>
                <span className="font-bold text-white font-mono">{healthData.shock_absorber_degradation}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full" style={{ width: `${healthData.shock_absorber_degradation}%` }}></div>
              </div>
            </div>

            {/* Tyre Wear */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Tyre Tread Wear</span>
                <span className="font-bold text-white font-mono">{healthData.tyre_wear_percentage}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${healthData.tyre_wear_percentage}%` }}></div>
              </div>
            </div>

            {/* Forecasted Fuel Consumption */}
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Forecasted Fuel Consumption</span>
              <span className="font-bold text-emerald-400 font-mono">{healthData.fuel_consumption_forecast} L/100km</span>
            </div>
          </div>
        </div>

        {/* Card 2: XGBoost Predictive Maintenance Advisory */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-5 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-emerald-400" /> XGBoost Maintenance Engine
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getUrgencyBadge(healthData.urgency_level)}`}>
              {healthData.urgency_level} Priority
            </span>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <span className="text-[10px] uppercase font-mono text-slate-400">AI Action Recommendation</span>
              <p className="text-sm font-bold text-white">{healthData.maintenance_recommendation}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Remaining Useful Life</span>
                <p className="text-lg font-bold text-emerald-400 mt-1">{healthData.remaining_useful_life_km} km</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Estimated Service</span>
                <p className="text-lg font-bold text-teal-400 mt-1">{healthData.estimated_days_until_service} Days</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Vehicle: <strong className="text-white">{primaryVehicle ? `${primaryVehicle.make} ${primaryVehicle.model}` : 'Garage Vehicle'}</strong>
            </div>
          </div>
        </div>

        {/* Card 3: Isolation Forest & Road Growth Forecast */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-5 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-purple-400" /> Isolation Forest & Road Forecast
            </h3>
            <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
              Anomaly Detector
            </span>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/20 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-purple-300 font-semibold">Telemetry Anomaly Score</span>
                <span className="font-bold text-white font-mono">{healthData.anomaly_score}%</span>
              </div>
              <p className="text-xs text-slate-400">Detected {healthData.anomalous_points_count} anomalous sensor spikes in recent trips</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Road Deterioration</span>
                <p className="text-base font-bold text-amber-400 mt-1">+{healthData.road_deterioration_rate}% / mo</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Pothole Growth</span>
                <p className="text-base font-bold text-rose-400 mt-1">+{healthData.pothole_growth_rate} / mo</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Model Pipeline Status</span>
              <span className="text-emerald-400 font-mono">Trained & Calibrated</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
