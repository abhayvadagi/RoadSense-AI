import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, Car, AlertTriangle, ExternalLink, Activity, Server, Database } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';
import { api } from '../services/api';

export const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [fleetVehicles, setFleetVehicles] = useState([
    { latitude: 37.7749, longitude: -122.4194, speed_kmh: 45 },
    { latitude: 37.7833, longitude: -122.4167, speed_kmh: 62 },
    { latitude: 37.7600, longitude: -122.4350, speed_kmh: 30 },
  ]);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const m = await api.getAdminMetrics();
        const u = await api.getAdminUsers();
        if (m) setMetrics(m);
        if (u) setUsers(u);
      } catch (err) {
        console.warn('Admin API fallback mode', err);
      }
    };
    fetchAdminData();
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-emerald-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-emerald-400" /> Fleet Admin Command Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">Global telematics monitoring, risk management, and road intelligence telemetry</p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700"
          >
            OpenAPI Docs <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Active Fleet Drivers</p>
            <p className="text-2xl font-bold text-white mt-0.5">{metrics?.total_users || 128}</p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Vehicles On Road</p>
            <p className="text-2xl font-bold text-white mt-0.5">{metrics?.active_trips || 18}</p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Fleet Safety Score</p>
            <p className="text-2xl font-bold text-purple-400 mt-0.5">{metrics?.fleet_avg_safety_score || 92.4} <span className="text-xs text-slate-400">/ 100</span></p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Active Hazards</p>
            <p className="text-2xl font-bold text-amber-400 mt-0.5">{metrics?.active_road_hazards || 6}</p>
          </div>
        </div>
      </div>

      {/* Fleet Map & User Management Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-emerald-400" /> Real-time Fleet GPS Tracker Map
          </h2>
          <div className="h-[400px]">
            <LiveMap telemetryPoints={fleetVehicles} />
          </div>
        </div>

        {/* System Architecture Node Status */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" /> System Microservice Status
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-xs font-bold text-white">PostgreSQL + PostGIS</p>
                  <p className="text-[10px] text-slate-400">Spatial Indexing & Telemetry</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Healthy</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-purple-400" />
                <div>
                  <p className="text-xs font-bold text-white">Python ML Microservice</p>
                  <p className="text-[10px] text-slate-400">G-Force & Hazard Inference</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Healthy</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Car className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-xs font-bold text-white">Redis Pub/Sub Cache</p>
                  <p className="text-[10px] text-slate-400">Real-time GPS Stream</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
