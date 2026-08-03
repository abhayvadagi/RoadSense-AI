import React, { useState, useEffect } from 'react';
import { Compass, Shield, Zap, Flame, Crown, Scale, Clock, DollarSign, Activity, ChevronRight, Navigation, Sparkles } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const RouteOptimizerPage = () => {
  const { vehicles } = useAuth();
  const primaryVehicle = vehicles.find(v => v.is_primary) || vehicles[0];

  const [preferredMode, setPreferredMode] = useState('suspension_saver');
  const [loading, setLoading] = useState(false);

  // Pre-calculated A* route options for comparison
  const [routes, setRoutes] = useState([
    {
      mode: 'suspension_saver',
      mode_title: '🛡 Suspension Protection Mode',
      total_distance_km: 19.8,
      travel_time_minutes: 26.4,
      estimated_fuel_cost: 2.85,
      suspension_damage_risk: 0.45,
      passenger_discomfort_index: 8.2,
      path_points: [
        { latitude: 37.7749, longitude: -122.4194, speed_kmh: 45 },
        { latitude: 37.7770, longitude: -122.4170, speed_kmh: 48 },
        { latitude: 37.7800, longitude: -122.4130, speed_kmh: 52 },
        { latitude: 37.7850, longitude: -122.4080, speed_kmh: 40 },
      ]
    },
    {
      mode: 'fastest',
      mode_title: '⚡ Fastest Time Mode',
      total_distance_km: 17.2,
      travel_time_minutes: 21.0,
      estimated_fuel_cost: 3.10,
      suspension_damage_risk: 4.80,
      passenger_discomfort_index: 28.5,
      path_points: [
        { latitude: 37.7749, longitude: -122.4194, speed_kmh: 65 },
        { latitude: 37.7790, longitude: -122.4150, speed_kmh: 70 },
        { latitude: 37.7850, longitude: -122.4080, speed_kmh: 58 },
      ]
    },
    {
      mode: 'eco_fuel',
      mode_title: '🍃 Eco & Fuel Saver Mode',
      total_distance_km: 16.9,
      travel_time_minutes: 24.5,
      estimated_fuel_cost: 2.15,
      suspension_damage_risk: 1.90,
      passenger_discomfort_index: 14.0,
      path_points: [
        { latitude: 37.7749, longitude: -122.4194, speed_kmh: 42 },
        { latitude: 37.7780, longitude: -122.4140, speed_kmh: 45 },
        { latitude: 37.7850, longitude: -122.4080, speed_kmh: 40 },
      ]
    },
    {
      mode: 'vip_comfort',
      mode_title: '👑 VIP Passenger Comfort Mode',
      total_distance_km: 20.4,
      travel_time_minutes: 27.8,
      estimated_fuel_cost: 2.95,
      suspension_damage_risk: 0.30,
      passenger_discomfort_index: 3.5,
      path_points: [
        { latitude: 37.7749, longitude: -122.4194, speed_kmh: 40 },
        { latitude: 37.7775, longitude: -122.4165, speed_kmh: 42 },
        { latitude: 37.7810, longitude: -122.4120, speed_kmh: 45 },
        { latitude: 37.7850, longitude: -122.4080, speed_kmh: 38 },
      ]
    }
  ]);

  const [activeRoute, setActiveRoute] = useState(routes[0]);

  const handleModeChange = (modeKey) => {
    setPreferredMode(modeKey);
    const selected = routes.find(r => r.mode === modeKey);
    if (selected) setActiveRoute(selected);
  };

  const handleRunOptimizer = async () => {
    setLoading(true);
    try {
      const res = await api.optimizeRoute(37.7749, -122.4194, 37.7850, -122.4080, preferredMode, primaryVehicle?.id);
      if (res && res.recommended_route) {
        const allOpts = [res.recommended_route, ...res.alternative_routes];
        setRoutes(allOpts);
        setActiveRoute(res.recommended_route);
      }
    } catch (err) {
      console.warn('Route optimizer API fallback mode', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-blue-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Compass className="w-7 h-7 text-blue-400" /> Personalized A* Route Optimization Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">Multi-objective pathfinding with custom AI edge costs for suspension, fuel, tyre wear, time & comfort</p>
        </div>

        <button
          onClick={handleRunOptimizer}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/20 transition"
        >
          <Sparkles className="w-4 h-4" /> {loading ? 'Running A* Search...' : 'Recalculate A* Paths'}
        </button>
      </div>

      {/* Driving Mode Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <button
          onClick={() => handleModeChange('suspension_saver')}
          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition text-left ${
            preferredMode === 'suspension_saver'
              ? 'bg-emerald-500/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Suspension Saver</p>
            <p className="text-[10px] text-slate-400">Avoids potholes & bumps</p>
          </div>
        </button>

        <button
          onClick={() => handleModeChange('fastest')}
          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition text-left ${
            preferredMode === 'fastest'
              ? 'bg-blue-500/20 border-blue-500/50 shadow-lg shadow-blue-500/10'
              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Fastest Time</p>
            <p className="text-[10px] text-slate-400">Bypasses traffic delay</p>
          </div>
        </button>

        <button
          onClick={() => handleModeChange('eco_fuel')}
          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition text-left ${
            preferredMode === 'eco_fuel'
              ? 'bg-teal-500/20 border-teal-500/50 shadow-lg shadow-teal-500/10'
              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Eco & Fuel Saver</p>
            <p className="text-[10px] text-slate-400">Optimizes fuel mileage</p>
          </div>
        </button>

        <button
          onClick={() => handleModeChange('vip_comfort')}
          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition text-left ${
            preferredMode === 'vip_comfort'
              ? 'bg-purple-500/20 border-purple-500/50 shadow-lg shadow-purple-500/10'
              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">VIP Comfort</p>
            <p className="text-[10px] text-slate-400">Max passenger smoothness</p>
          </div>
        </button>

        <button
          onClick={() => handleModeChange('balanced')}
          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition text-left col-span-2 sm:col-span-1 ${
            preferredMode === 'balanced'
              ? 'bg-indigo-500/20 border-indigo-500/50 shadow-lg shadow-indigo-500/10'
              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Balanced Smart</p>
            <p className="text-[10px] text-slate-400">Composite AI weights</p>
          </div>
        </button>
      </div>

      {/* Main Split: Interactive Route Map & Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map View */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400" /> A* Path Overlay ({activeRoute.mode_title})
            </h2>
            <span className="text-xs text-slate-400 font-mono">Distance: {activeRoute.total_distance_km} km</span>
          </div>

          <div className="h-[460px]">
            <LiveMap telemetryPoints={activeRoute.path_points} />
          </div>
        </div>

        {/* Side-by-Side Driving Mode Metrics */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 backdrop-blur-xl">
          <h3 className="text-base font-bold text-white">Side-by-Side Driving Mode Comparison</h3>
          
          <div className="space-y-3">
            {routes.map((r) => {
              const isSelected = r.mode === preferredMode;
              return (
                <div
                  key={r.mode}
                  onClick={() => handleModeChange(r.mode)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-950/40 border-blue-500/50 shadow-lg shadow-blue-500/10'
                      : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-white">{r.mode_title}</span>
                    <span className="text-xs font-mono font-bold text-blue-400">{r.travel_time_minutes} mins</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 pt-2 border-t border-slate-800/60">
                    <div>
                      <span className="text-slate-500">Fuel Cost:</span>
                      <p className="font-bold text-white">${r.estimated_fuel_cost}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Susp. Risk:</span>
                      <p className={`font-bold ${r.suspension_damage_risk < 1.0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        ${r.suspension_damage_risk}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Discomfort:</span>
                      <p className={`font-bold ${r.passenger_discomfort_index < 10.0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {r.passenger_discomfort_index} pts
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
