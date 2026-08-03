import React, { useState, useEffect } from 'react';
import { Database, Activity, AlertTriangle, ShieldCheck, Flame, Gauge, Clock, Layers, RefreshCw, Zap } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';
import { api } from '../services/api';

export const RoadMemoryPage = () => {
  const [segments, setSegments] = useState([
    {
      id: 'seg-1',
      segment_hash: 'a1b2c3d4e5f6',
      segment_name: 'Market St - Financial District Corridor',
      start_latitude: 37.7749,
      start_longitude: -122.4194,
      end_latitude: 37.7790,
      end_longitude: -122.4150,
      pothole_count: 3,
      pothole_severity: 7.8,
      speed_breaker_count: 1,
      speed_breaker_severity: 4.2,
      road_smoothness_score: 72.4,
      vibration_score: 1.85,
      suspension_impact_score: 3.42,
      average_speed: 42.5,
      traffic_delay: 14.2,
      fuel_efficiency: 16.8,
      weather_impact: 'clear',
      confidence_score: 92.5,
      sample_trip_count: 28,
      last_updated_at: new Date().toISOString()
    },
    {
      id: 'seg-2',
      segment_hash: 'f6e5d4c3b2a1',
      segment_name: 'Embarcadero Coastal Parkway',
      start_latitude: 37.7790,
      start_longitude: -122.4150,
      end_latitude: 37.7850,
      end_longitude: -122.4080,
      pothole_count: 0,
      pothole_severity: 0.0,
      speed_breaker_count: 0,
      speed_breaker_severity: 0.0,
      road_smoothness_score: 96.8,
      vibration_score: 0.42,
      suspension_impact_score: 1.12,
      average_speed: 58.0,
      traffic_delay: 2.1,
      fuel_efficiency: 19.5,
      weather_impact: 'clear',
      confidence_score: 98.0,
      sample_trip_count: 45,
      last_updated_at: new Date().toISOString()
    }
  ]);

  const [selectedSeg, setSelectedSeg] = useState(segments[0]);

  useEffect(() => {
    const fetchMemory = async () => {
      try {
        const data = await api.getRoadMemorySegments();
        if (data && data.length > 0) {
          setSegments(data);
          setSelectedSeg(data[0]);
        }
      } catch (e) {
        console.warn('Road Memory API fallback mode', e);
      }
    };
    fetchMemory();
  }, []);

  const getSmoothnessBadge = (score) => {
    if (score >= 88) return { label: 'Glass Smooth', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
    if (score >= 70) return { label: 'Moderate Bumps', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
    return { label: 'Severe Potholes / Damage', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
  };

  const badge = getSmoothnessBadge(selectedSeg.road_smoothness_score);

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Database className="w-7 h-7 text-purple-400" /> Persistent Road Memory Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">Multi-trip spatial learning database storing vibration RMS, pothole severity & suspension G-force impact</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-purple-400" /> {segments.length} Spatial Segments Learned
          </span>
        </div>
      </div>

      {/* Main Split: Segment Map & Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map View */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" /> Spatial Quality Heatmap
            </h2>
            <span className="text-xs text-slate-400">Green = Smooth | Yellow = Bumpy | Red = Pothole Damage</span>
          </div>

          <div className="h-[450px]">
            <LiveMap
              telemetryPoints={[
                { latitude: selectedSeg.start_latitude, longitude: selectedSeg.start_longitude, speed_kmh: selectedSeg.average_speed },
                { latitude: selectedSeg.end_latitude, longitude: selectedSeg.end_longitude, speed_kmh: selectedSeg.average_speed },
              ]}
            />
          </div>
        </div>

        {/* Road Segment Inspector Panel */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-5 backdrop-blur-xl">
          <div className="flex items-start justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400">Hash: {selectedSeg.segment_hash.slice(0, 10)}</span>
              <h3 className="text-base font-bold text-white mt-0.5">{selectedSeg.segment_name || 'Spatial Road Block'}</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.bg}`}>
              {badge.label}
            </span>
          </div>

          {/* Smoothness Index Score */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase font-mono">Smoothness Score</p>
              <p className="text-3xl font-extrabold text-white mt-1">{selectedSeg.road_smoothness_score} <span className="text-xs font-normal text-slate-400">/ 100</span></p>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-400 uppercase font-mono">Confidence Level</p>
              <p className="text-lg font-bold text-purple-400 mt-1">{selectedSeg.confidence_score}%</p>
              <p className="text-[10px] text-slate-500 font-mono">{selectedSeg.sample_trip_count} trip observations</p>
            </div>
          </div>

          {/* 13 Key Road Memory Fields Table */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Potholes</span>
              <p className="text-white font-bold">{selectedSeg.pothole_count} <span className="text-[10px] text-slate-400">(Sev: {selectedSeg.pothole_severity}/10)</span></p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><Activity className="w-3.5 h-3.5 text-amber-400" /> Speed Breakers</span>
              <p className="text-white font-bold">{selectedSeg.speed_breaker_count} <span className="text-[10px] text-slate-400">(Sev: {selectedSeg.speed_breaker_severity}/10)</span></p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-indigo-400" /> Vibration RMS</span>
              <p className="text-white font-bold">{selectedSeg.vibration_score} m/s²</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Suspension Impact</span>
              <p className="text-white font-bold">{selectedSeg.suspension_impact_score} G</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><Gauge className="w-3.5 h-3.5 text-blue-400" /> Average Speed</span>
              <p className="text-white font-bold">{selectedSeg.average_speed} km/h</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-purple-400" /> Traffic Delay</span>
              <p className="text-white font-bold">+{selectedSeg.traffic_delay} sec</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-400" /> Fuel Efficiency</span>
              <p className="text-white font-bold">{selectedSeg.fuel_efficiency} km/l</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-0.5">
              <span className="text-slate-400 flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5 text-teal-400" /> Weather Impact</span>
              <p className="text-white font-bold capitalize">{selectedSeg.weather_impact}</p>
            </div>
          </div>

          {/* Segment Selector Pills */}
          <div className="pt-2">
            <p className="text-xs font-semibold text-slate-400 mb-2">Select Road Segment</p>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {segments.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSeg(s)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between border transition ${
                    selectedSeg.id === s.id
                      ? 'bg-purple-600/20 border-purple-500/50 text-white font-semibold'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="truncate">{s.segment_name || s.segment_hash.slice(0, 12)}</span>
                  <span className="font-mono text-[10px] text-purple-300 font-bold">{s.road_smoothness_score} pts</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
