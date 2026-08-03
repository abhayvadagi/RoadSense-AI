import React from 'react';
import { ShieldCheck, Zap, AlertCircle, TrendingUp, Gauge } from 'lucide-react';

export const DriverScoreCard = ({ score = 92.5, metrics = {} }) => {
  const getScoreColor = (val) => {
    if (val >= 88) return 'from-emerald-500 to-teal-400 text-emerald-400';
    if (val >= 75) return 'from-amber-500 to-yellow-400 text-amber-400';
    return 'from-rose-500 to-red-400 text-rose-400';
  };

  const getScoreBadge = (val) => {
    if (val >= 88) return { label: 'Safe Driver', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
    if (val >= 75) return { label: 'Moderate Risk', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
    return { label: 'High Risk', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
  };

  const badge = getScoreBadge(score);

  const defaultMetrics = [
    { label: 'Acceleration Smoothness', value: metrics.acceleration_score || 94.0, icon: Zap },
    { label: 'Braking Severity', value: metrics.braking_score || 88.5, icon: AlertCircle },
    { label: 'Cornering Stability', value: metrics.cornering_score || 95.0, icon: TrendingUp },
    { label: 'Speed Limit Compliance', value: metrics.speed_compliance_score || 92.0, icon: Gauge },
  ];

  return (
    <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white leading-none">AI Safety Rating</h3>
            <p className="text-xs text-slate-400">Evaluated by DriveMemory ML Microservice</p>
          </div>
        </div>

        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}>
          {badge.label}
        </span>
      </div>

      {/* Main Score Display */}
      <div className="my-4 flex items-center justify-around bg-slate-950/60 p-6 rounded-2xl border border-slate-800/80">
        <div className="text-center">
          <div className={`text-5xl font-extrabold tracking-tight bg-gradient-to-r ${getScoreColor(score)} bg-clip-text text-transparent`}>
            {score}
          </div>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono tracking-wider">Overall Index / 100</p>
        </div>
      </div>

      {/* Individual Breakdown Bars */}
      <div className="space-y-3 mt-2">
        {defaultMetrics.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-indigo-400" />
                  {item.label}
                </span>
                <span className="text-white font-mono">{item.value}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
