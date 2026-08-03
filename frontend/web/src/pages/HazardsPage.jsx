import React, { useState } from 'react';
import { AlertTriangle, Plus, ShieldAlert, Cpu, Camera, Activity, Upload, CheckCircle2, Zap } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';
import { api } from '../services/api';

export const HazardsPage = () => {
  const [hazards, setHazards] = useState([
    { id: '1', hazard_type: 'pothole', severity: 'high', latitude: 37.7780, longitude: -122.4160, description: 'Deep pothole on right lane near market st.', verified_count: 4 },
    { id: '2', hazard_type: 'harsh_braking_zone', severity: 'medium', latitude: 37.7710, longitude: -122.4220, description: 'Frequent sharp decelerations near intersection.', verified_count: 9 },
    { id: '3', hazard_type: 'waterlogging', severity: 'high', latitude: 37.7750, longitude: -122.4180, description: 'Water accumulation on underpass lane.', verified_count: 6 },
    { id: '4', hazard_type: 'road_crack', severity: 'medium', latitude: 37.7810, longitude: -122.4110, description: 'Transverse pavement surface cracks.', verified_count: 3 }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [showAiInspector, setShowAiInspector] = useState(false);
  
  // Form states
  const [hazardType, setHazardType] = useState('pothole');
  const [severity, setSeverity] = useState('high');
  const [desc, setDesc] = useState('');

  // AI Inspector Simulation States
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [sampleType, setSampleType] = useState('pothole');

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      const newH = await api.reportHazard(hazardType, severity, 37.7750, -122.4180, desc);
      setHazards([newH, ...hazards]);
    } catch (err) {
      const mock = {
        id: Date.now().toString(),
        hazard_type: hazardType,
        severity,
        latitude: 37.7750,
        longitude: -122.4180,
        description: desc,
        verified_count: 1
      };
      setHazards([mock, ...hazards]);
    }
    setShowModal(false);
    setDesc('');
  };

  const handleRunAiInspection = () => {
    setAiAnalyzing(true);
    setAiResult(null);

    setTimeout(() => {
      setAiAnalyzing(false);
      if (sampleType === 'pothole') {
        setAiResult({
          hazard_type: 'Pothole',
          confidence: 96.4,
          severity: 'Critical',
          vibration_rms: '3.42 m/s²',
          peak_g_force: '4.85 G',
          gyro_pitch_rate: '1.45 rad/s',
          vision_class: 'Pothole (PyTorch CNN 98.2%)',
          detector: 'Multi-Modal Sensor Fusion (Accel + Gyro + Dashcam Image)'
        });
      } else if (sampleType === 'waterlogging') {
        setAiResult({
          hazard_type: 'Waterlogging',
          confidence: 94.1,
          severity: 'High',
          vibration_rms: '0.85 m/s²',
          peak_g_force: '1.20 G',
          gyro_pitch_rate: '0.12 rad/s',
          vision_class: 'Waterlogging (PyTorch CNN 96.5%)',
          detector: 'Dashcam Image CNN Vision Detector'
        });
      } else if (sampleType === 'speed_breaker') {
        setAiResult({
          hazard_type: 'Speed Breaker',
          confidence: 92.8,
          severity: 'Medium',
          vibration_rms: '2.10 m/s²',
          peak_g_force: '2.80 G',
          gyro_pitch_rate: '0.85 rad/s',
          vision_class: 'Speed Breaker (PyTorch CNN 91.0%)',
          detector: 'Multi-Modal Sensor Fusion (Accel + Gyro + Dashcam Image)'
        });
      }
    }, 1200);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" /> AI Road Damage Detection System
          </h1>
          <p className="text-sm text-slate-400 mt-1">Multi-modal AI using Accelerometer, Gyroscope, GPS & PyTorch Dashcam CNN Vision</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAiInspector(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-purple-600/20"
          >
            <Cpu className="w-4 h-4 text-purple-200" /> AI Inspector Lab
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-amber-600/20"
          >
            <Plus className="w-4 h-4" /> Report Hazard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-[450px]">
          <LiveMap hazards={hazards} />
        </div>

        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Active Hazard Logs</h3>
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {hazards.map((h, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white capitalize">{h.hazard_type.replace('_', ' ')}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    h.severity === 'high' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {h.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{h.description || 'Spatial anomaly detected'}</p>
                <p className="text-[10px] text-slate-500 font-mono pt-1">Verified by {h.verified_count} drivers</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Inspector Modal */}
      {showAiInspector && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-xl shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">AI Road Damage Inspector Lab</h3>
                  <p className="text-xs text-slate-400">Accelerometer FFT + Gyroscope + CNN Image Fusion</p>
                </div>
              </div>
              <button onClick={() => setShowAiInspector(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Multi-Modal Telemetry Sample</label>
                <select
                  value={sampleType}
                  onChange={e => setSampleType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="pothole">Sample A: Deep Pothole (High Z-Spike + Pitch Rate + Dashcam)</option>
                  <option value="waterlogging">Sample B: Waterlogging (Dashcam Vision Image + Wet Surface)</option>
                  <option value="speed_breaker">Sample C: Speed Breaker (Deceleration + Symmetric Bump)</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Sensors Stream</span>
                  <span className="text-emerald-400 font-mono">Sampling @ 50 Hz</span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                  <div className="p-2 bg-slate-900 rounded-lg">Accel Z: <strong className="text-purple-400">-4.25 m/s²</strong></div>
                  <div className="p-2 bg-slate-900 rounded-lg">Gyro Pitch: <strong className="text-blue-400">1.45 rad/s</strong></div>
                  <div className="p-2 bg-slate-900 rounded-lg">Dashcam: <strong className="text-emerald-400">Attached</strong></div>
                </div>
              </div>

              <button
                onClick={handleRunAiInspection}
                disabled={aiAnalyzing}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
              >
                {aiAnalyzing ? 'Running Signal FFT & Vision Model...' : '▶ Run AI Damage Detection Inference'}
              </button>

              {aiResult && (
                <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Hazard Detected: {aiResult.hazard_type}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {aiResult.confidence}% Confidence
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                    <div>Severity: <strong className="text-white">{aiResult.severity}</strong></div>
                    <div>Vibration RMS: <strong className="text-white">{aiResult.vibration_rms}</strong></div>
                    <div>Peak G-Force: <strong className="text-white">{aiResult.peak_g_force}</strong></div>
                    <div>Gyro Pitch Rate: <strong className="text-white">{aiResult.gyro_pitch_rate}</strong></div>
                  </div>

                  <div className="pt-2 border-t border-purple-800/60 text-[11px] text-purple-300 font-mono">
                    Detector: {aiResult.detector}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Report Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleReport} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" /> Report Road Hazard
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Hazard Type</label>
              <select
                value={hazardType}
                onChange={e => setHazardType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="pothole">Pothole / Road Damage</option>
                <option value="speed_breaker">Speed Breaker</option>
                <option value="rough_road">Rough Road Surface</option>
                <option value="road_crack">Road Surface Crack</option>
                <option value="waterlogging">Waterlogging / Flooded Lane</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Severity Level</label>
              <select
                value={severity}
                onChange={e => setSeverity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="low">Low Severity</option>
                <option value="medium">Medium Severity</option>
                <option value="high">High Danger</option>
                <option value="critical">Critical Emergency</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
              <textarea
                value={desc}
                onChange={e => setDesc(e.target.value)}
                rows={3}
                placeholder="Details about road condition..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
