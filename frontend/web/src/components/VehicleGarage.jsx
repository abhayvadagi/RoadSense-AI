import React, { useState } from 'react';
import { X, Car, Plus, Star, Trash2, Fuel, Gauge, Sliders, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const VehicleGarage = ({ isOpen, onClose }) => {
  const { vehicles, addVehicle, setPrimaryVehicle, deleteVehicle } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [make, setMake] = useState('Toyota');
  const [model, setModel] = useState('Camry');
  const [year, setYear] = useState(2024);
  const [transmission, setTransmission] = useState('Automatic');
  const [tyreSize, setTyreSize] = useState('225/45 R17');
  const [suspensionType, setSuspensionType] = useState('McPherson Strut');
  const [fuelType, setFuelType] = useState('Hybrid');
  const [averageMileage, setAverageMileage] = useState(18.5);
  const [isPrimary, setIsPrimary] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await addVehicle({
        make,
        model,
        year: parseInt(year),
        transmission,
        tyre_size: tyreSize,
        suspension_type: suspensionType,
        fuel_type: fuelType,
        average_mileage: parseFloat(averageMileage),
        is_primary: isPrimary
      });
      setShowAddForm(false);
    } catch (err) {
      setError(err.message || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white font-display">Vehicle Garage & Specs</h2>
              <p className="text-xs text-slate-400">Manage multiple vehicles & telematics specs for AI scoring</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" /> Add Vehicle
              </button>
            )}
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {error}
          </div>
        )}

        {/* Add New Vehicle Form */}
        {showAddForm ? (
          <form onSubmit={handleAddVehicle} className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Car className="w-4 h-4 text-indigo-400" /> Register Vehicle Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Make</label>
                <input
                  type="text"
                  required
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  placeholder="e.g. Tesla, Toyota, BMW"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Model</label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Model 3, Camry, M3"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Model Year</label>
                <input
                  type="number"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                  <option value="CVT">CVT</option>
                  <option value="Single-Speed">Single-Speed EV</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Tyre Size Specification</label>
                <input
                  type="text"
                  required
                  value={tyreSize}
                  onChange={(e) => setTyreSize(e.target.value)}
                  placeholder="e.g. 235/45 R18"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Suspension Architecture</label>
                <select
                  value={suspensionType}
                  onChange={(e) => setSuspensionType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="McPherson Strut">McPherson Strut</option>
                  <option value="Double Wishbone">Double Wishbone</option>
                  <option value="Air Suspension">Adaptive Air Suspension</option>
                  <option value="Multi-link">Multi-link Rear</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Fuel / Powertrain Type</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="Gasoline">Gasoline</option>
                  <option value="Electric">Electric (EV)</option>
                  <option value="Hybrid">Plug-in Hybrid</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Average Mileage (km/l or kWh/100km)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={averageMileage}
                  onChange={(e) => setAverageMileage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isPrimary"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="rounded border-slate-800 text-indigo-600 focus:ring-0"
              />
              <label htmlFor="isPrimary" className="text-xs text-slate-300">Set as Primary Active Vehicle</label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow"
              >
                {loading ? 'Saving...' : 'Save Vehicle to Garage'}
              </button>
            </div>
          </form>
        ) : (
          /* Vehicle Cards Grid */
          <div className="space-y-4">
            {vehicles.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-800 rounded-2xl space-y-3">
                <Car className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No Vehicles Registered Yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Add your vehicle specifications (tyres, suspension, powertrain) to enable precision telemetry scoring.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl"
                >
                  + Add First Vehicle
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    className={`bg-slate-950/70 rounded-2xl p-4 border transition-all ${
                      v.is_primary ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-base">{v.make} {v.model}</h4>
                          <span className="text-xs text-slate-400 font-mono">({v.year})</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{v.fuel_type} • {v.transmission}</p>
                      </div>

                      {v.is_primary ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Primary
                        </span>
                      ) : (
                        <button
                          onClick={() => setPrimaryVehicle(v.id)}
                          className="text-[10px] text-indigo-400 hover:underline font-semibold"
                        >
                          Set Primary
                        </button>
                      )}
                    </div>

                    {/* Specs Table */}
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-[11px]">
                      <div>
                        <span className="text-slate-500">Tyre Size:</span>
                        <p className="text-slate-200 font-medium">{v.tyre_size}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Suspension:</span>
                        <p className="text-slate-200 font-medium">{v.suspension_type}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Avg Mileage:</span>
                        <p className="text-slate-200 font-medium">{v.average_mileage} km/l</p>
                      </div>
                      <div className="flex items-end justify-end">
                        <button
                          onClick={() => deleteVehicle(v.id)}
                          className="p-1 text-slate-500 hover:text-rose-400"
                          title="Delete Vehicle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
