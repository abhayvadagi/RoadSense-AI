import React from 'react';
import { LayoutDashboard, MapPin, AlertTriangle, ShieldCheck, Activity, Smartphone, Server, Database, Compass, Wrench, BarChart3 } from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'user', label: 'User Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics Hub', icon: BarChart3 },
    { id: 'predictive-maintenance', label: 'ML Predictions', icon: Wrench },
    { id: 'trips', label: 'Live GPS & Trips', icon: MapPin },
    { id: 'route-optimizer', label: 'Route Optimizer', icon: Compass },
    { id: 'road-memory', label: 'Road Memory Engine', icon: Database },
    { id: 'hazards', label: 'Road Hazards', icon: AlertTriangle },
    { id: 'admin', label: 'Admin Fleet Overview', icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-slate-900/70 border-r border-slate-800 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Main Menu</p>
          <div className="space-y-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* System Health Card */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Platform Status
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Online
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] text-slate-400">
            <div className="flex justify-between">
              <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3 text-slate-500"/> Spatial Maps</span>
              <span className="text-blue-400 font-mono">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1"><Wrench className="w-3 h-3 text-slate-500"/> PyTorch / XGB</span>
              <span className="text-teal-400 font-mono">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1"><Compass className="w-3 h-3 text-slate-500"/> A* Optimizer</span>
              <span className="text-indigo-400 font-mono">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1"><Database className="w-3 h-3 text-slate-500"/> Road Memory</span>
              <span className="text-purple-400 font-mono">Active</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <p className="text-[11px] text-slate-500 text-center">
          RoadSense AI &copy; 2026<br/>
          Spatial Telematics Engine
        </p>
      </div>
    </aside>
  );
};
