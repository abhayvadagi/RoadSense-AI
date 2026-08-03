import React from 'react';
import { Sun, Moon, Shield, Navigation, Car, LogOut, Cpu, KeyRound, CheckCircle, Database, Compass, Wrench, BarChart3 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ activeTab, setActiveTab }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, vehicles, logout, switchRole, setIsAuthModalOpen, setIsGarageModalOpen } = useAuth();

  const primaryVehicle = vehicles.find(v => v.is_primary) || vehicles[0];

  return (
    <nav className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-50">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('user')}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Navigation className="w-6 h-6 text-white animate-pulse" />
        </div>
        <div>
          <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5 font-display">
            RoadSense <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">AI</span>
          </span>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Road Intelligence Platform</p>
        </div>
      </div>

      {/* Quick Navigation Pills */}
      <div className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab('user')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'user'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          Dashboard
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
            activeTab === 'analytics'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-300" /> Analytics Hub
        </button>

        <button
          onClick={() => setActiveTab('predictive-maintenance')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
            activeTab === 'predictive-maintenance'
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Wrench className="w-4 h-4 text-teal-300" /> ML Predictions
        </button>

        <button
          onClick={() => setActiveTab('route-optimizer')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
            activeTab === 'route-optimizer'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Compass className="w-4 h-4 text-indigo-300" /> Optimizer
        </button>

        <button
          onClick={() => setActiveTab('road-memory')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
            activeTab === 'road-memory'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Database className="w-4 h-4 text-purple-300" /> Memory
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
            activeTab === 'admin'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Shield className="w-4 h-4" /> Admin
        </button>
      </div>

      {/* Controls & Profile */}
      <div className="flex items-center gap-3">
        {/* Vehicle Garage Trigger Pill */}
        <button
          onClick={() => setIsGarageModalOpen(true)}
          className="hidden sm:flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 px-3.5 py-1.5 rounded-xl border border-slate-700 transition shadow-sm text-xs font-semibold"
          title="Manage Vehicles"
        >
          <Car className="w-4 h-4 text-emerald-400" />
          <span>
            {primaryVehicle ? `${primaryVehicle.make} ${primaryVehicle.model}` : 'My Garage'}
          </span>
          <span className="bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded text-[10px]">{vehicles.length}</span>
        </button>

        {/* Role Switcher */}
        <button
          onClick={() => switchRole(user?.role === 'admin' ? 'driver' : 'admin')}
          className="hidden lg:flex items-center gap-1.5 text-xs bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-700 transition"
          title="Toggle Role View"
        >
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>Role: <strong className="text-emerald-400 capitalize">{user?.role || 'driver'}</strong></span>
        </button>

        {/* Dark/Light Mode Switch */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition border border-slate-700"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
        </button>

        {/* User Auth Pill */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div
              onClick={() => setIsGarageModalOpen(true)}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow cursor-pointer relative"
            >
              {user?.full_name?.charAt(0) || 'D'}
              {user?.is_verified && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center">
                  <CheckCircle className="w-2.5 h-2.5 text-slate-950" />
                </span>
              )}
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
              title="Logout Session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow"
          >
            <KeyRound className="w-3.5 h-3.5" /> Sign In
          </button>
        )}
      </div>
    </nav>
  );
};
