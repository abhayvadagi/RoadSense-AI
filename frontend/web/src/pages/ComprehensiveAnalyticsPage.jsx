import React, { useState, useEffect } from 'react';
import { BarChart3, Map, ShieldCheck, Flame, AlertTriangle, TrendingUp, Clock, Gauge, Layers, Wrench, Activity, ChevronRight } from 'lucide-react';
import { AnalyticsMap } from '../components/AnalyticsMap';
import { api } from '../services/api';

export const ComprehensiveAnalyticsPage = () => {
  const [activeLayer, setActiveLayer] = useState('road_quality');
  const [analytics, setAnalytics] = useState({
    vehicle_health_score: {
      overall_score: 94.0,
      suspension_health: 92.5,
      tyre_health: 95.0,
      shock_absorber_health: 91.0,
      engine_efficiency: 97.5,
      status: "Excellent Condition"
    },
    monthly_driving_stats: {
      total_distance_km: 1420.5,
      average_speed_kmh: 48.2,
      eco_driving_score: 92.0,
      total_trips: 42,
      driving_hours: 29.5,
      fuel_saved_liters: 14.8
    },
    road_deterioration_trends: [
      { month: 'Sep', road_smoothness: 94.2, pothole_growth_index: 0.5 },
      { month: 'Oct', road_smoothness: 93.0, pothole_growth_index: 0.8 },
      { month: 'Nov', road_smoothness: 91.5, pothole_growth_index: 1.2 },
      { month: 'Dec', road_smoothness: 89.0, pothole_growth_index: 1.9 },
      { month: 'Jan', road_smoothness: 88.2, pothole_growth_index: 2.4 },
      { month: 'Feb (Forecast)', road_smoothness: 86.5, pothole_growth_index: 3.1 }
    ],
    route_comparison_analytics: [
      { mode: 'Suspension Protection', time_min: 26.4, fuel_cost: 2.85, suspension_risk: 0.45, comfort: 96.5 },
      { mode: 'Fastest Time', time_min: 21.0, fuel_cost: 3.10, suspension_risk: 4.80, comfort: 71.5 },
      { mode: 'Eco Fuel', time_min: 24.5, fuel_cost: 2.15, suspension_risk: 1.90, comfort: 86.0 },
      { mode: 'VIP Comfort', time_min: 27.8, fuel_cost: 2.95, suspension_risk: 0.30, comfort: 98.5 }
    ],
    maintenance_prediction_timeline: [
      { milestone: 'Rotate Tyres & Check Alignment', due_in_km: 3200, estimated_days: 64, priority: 'Medium' },
      { milestone: 'Inspect Front Shock Struts & Dampers', due_in_km: 8500, estimated_days: 170, priority: 'Low' },
      { milestone: 'Brake Fluid & Brake Pad Servicing', due_in_km: 14000, estimated_days: 280, priority: 'Low' },
      { milestone: 'Suspension Bushing & Arm Inspection', due_in_km: 22000, estimated_days: 440, priority: 'Low' }
    ]
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await api.getComprehensiveAnalytics();
        if (data) setAnalytics(data);
      } catch (err) {
        console.warn('Analytics API fallback mode', err);
      }
    };
    fetchAnalytics();
  }, []);

  const health = analytics.vehicle_health_score;
  const monthly = analytics.monthly_driving_stats;

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-blue-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-blue-400" /> Comprehensive Analytics Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">Multi-layer spatial maps, vehicle health gauges, route comparisons & predictive timelines</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-400" /> Fleet Intelligence Active
          </span>
        </div>
      </div>

      {/* Top KPIs: Vehicle Health Score & Monthly Driving Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Vehicle Health Score Gauge Card */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 backdrop-blur-xl lg:col-span-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Vehicle Health Score</h3>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <div className="w-28 h-28 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 flex items-center justify-center bg-slate-950/80 shadow-lg shadow-emerald-500/10">
              <span className="text-3xl font-extrabold text-white">{health.overall_score} <span className="text-xs font-normal text-slate-400">/ 100</span></span>
            </div>
            <p className="text-xs font-bold text-emerald-400 mt-3">{health.status}</p>
          </div>

          <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
            <div className="flex justify-between text-slate-400">
              <span>Suspension:</span> <strong className="text-white">{health.suspension_health}%</strong>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tyres:</span> <strong className="text-white">{health.tyre_health}%</strong>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Shock Absorbers:</span> <strong className="text-white">{health.shock_absorber_health}%</strong>
            </div>
          </div>
        </div>

        {/* Monthly Driving Statistics (3 Cards) */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Monthly Distance</span>
              <Gauge className="w-5 h-5 text-blue-400" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-white">{monthly.total_distance_km} <span className="text-xs font-normal text-slate-400">km</span></p>
              <p className="text-xs text-slate-400 mt-1">{monthly.total_trips} total trips logged</p>
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Eco Driving Rating</span>
              <Flame className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-emerald-400">{monthly.eco_driving_score}%</p>
              <p className="text-xs text-slate-400 mt-1">Saved ~{monthly.fuel_saved_liters} L fuel</p>
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Average Speed</span>
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-white">{monthly.average_speed_kmh} <span className="text-xs font-normal text-slate-400">km/h</span></p>
              <p className="text-xs text-slate-400 mt-1">{monthly.driving_hours} hrs behind wheel</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Multi-Layer Heatmap Viewport */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Map className="w-5 h-5 text-indigo-400" /> Spatial Analytics Heatmap Layers
          </h2>

          {/* Layer Selector Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setActiveLayer('road_quality')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                activeLayer === 'road_quality' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              🗺 Road Quality Map
            </button>

            <button
              onClick={() => setActiveLayer('suspension_impact')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                activeLayer === 'suspension_impact' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              💥 Suspension Impact
            </button>

            <button
              onClick={() => setActiveLayer('fuel_efficiency')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                activeLayer === 'fuel_efficiency' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              ⛽ Fuel Efficiency
            </button>

            <button
              onClick={() => setActiveLayer('pothole_density')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                activeLayer === 'pothole_density' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              🕳 Pothole Density
            </button>
          </div>
        </div>

        <div className="h-[450px]">
          <AnalyticsMap activeLayer={activeLayer} heatmapData={analytics.spatial_heatmap_layers} />
        </div>
      </div>

      {/* Lower Grid: Route Comparisons, Road Trends & Maintenance Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Route Comparison Analytics */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400" /> Route Comparison Analytics
          </h3>

          <div className="space-y-3">
            {analytics.route_comparison_analytics.map((r, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 space-y-1 text-xs">
                <div className="flex justify-between font-bold text-white">
                  <span>{r.mode}</span>
                  <span className="text-blue-400">{r.time_min} mins</span>
                </div>
                <div className="flex justify-between text-slate-400 pt-1">
                  <span>Fuel: ${r.fuel_cost}</span>
                  <span>Suspension Risk: <strong className={r.suspension_risk < 1.0 ? 'text-emerald-400' : 'text-rose-400'}>${r.suspension_risk}</strong></span>
                  <span>Comfort: <strong className="text-purple-400">{r.comfort}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Road Deterioration Trends Timeline */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" /> Road Deterioration Trajectory
          </h3>

          <div className="space-y-3">
            {analytics.road_deterioration_trends.map((t, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t.month}</span>
                  <span className="font-bold text-white font-mono">{t.road_smoothness} pts</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full" style={{ width: `${t.road_smoothness}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Maintenance Prediction Timeline */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-emerald-400" /> Predictive Maintenance Milestones
          </h3>

          <div className="space-y-3">
            {analytics.maintenance_prediction_timeline.map((m, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{m.milestone}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {m.priority}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400 pt-1 font-mono text-[11px]">
                  <span>Due in: <strong className="text-emerald-400">{m.due_in_km} km</strong></span>
                  <span>Est. Time: <strong className="text-teal-400">{m.estimated_days} days</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
