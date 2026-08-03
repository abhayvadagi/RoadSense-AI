import React, { useState } from 'react';
import { MapPin, Navigation, Clock, ShieldCheck, ChevronRight } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';

export const TripsPage = () => {
  const [selectedTrip, setSelectedTrip] = useState({
    id: 'trip-1',
    title: 'San Francisco City Circuit',
    start_time: '2026-08-03 14:20',
    total_distance_km: 18.4,
    duration_seconds: 1680,
    average_speed_kmh: 42.5,
    max_speed_kmh: 68.0,
    safety_score: 96.0,
    points: [
      { latitude: 37.7749, longitude: -122.4194, speed_kmh: 45 },
      { latitude: 37.7765, longitude: -122.4178, speed_kmh: 52 },
      { latitude: 37.7790, longitude: -122.4150, speed_kmh: 58 },
      { latitude: 37.7812, longitude: -122.4125, speed_kmh: 40 },
    ]
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <MapPin className="w-6 h-6 text-indigo-400" /> Recorded Trip Trajectories
        </h1>
        <p className="text-sm text-slate-400 mt-1">Spatial GIS line lineage and driving performance analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-[500px]">
          <LiveMap telemetryPoints={selectedTrip.points} />
        </div>

        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-white">{selectedTrip.title}</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Score: {selectedTrip.safety_score}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <p className="text-xs text-slate-400">Total Distance</p>
              <p className="text-lg font-bold text-white mt-0.5">{selectedTrip.total_distance_km} km</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <p className="text-xs text-slate-400">Duration</p>
              <p className="text-lg font-bold text-white mt-0.5">28 mins</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <p className="text-xs text-slate-400">Average Speed</p>
              <p className="text-lg font-bold text-white mt-0.5">{selectedTrip.average_speed_kmh} km/h</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <p className="text-xs text-slate-400">Max Speed</p>
              <p className="text-lg font-bold text-white mt-0.5">{selectedTrip.max_speed_kmh} km/h</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
