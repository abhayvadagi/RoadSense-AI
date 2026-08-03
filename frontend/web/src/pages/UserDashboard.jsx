import React, { useState, useEffect } from 'react';
import { Play, Square, Navigation, Activity, Clock, ShieldCheck, Flame, Compass, Car, Sliders } from 'lucide-react';
import { LiveMap } from '../components/LiveMap';
import { DriverScoreCard } from '../components/DriverScoreCard';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const UserDashboard = ({ setActiveTab }) => {
  const { user, vehicles, setIsGarageModalOpen } = useAuth();
  const primaryVehicle = vehicles.find(v => v.is_primary) || vehicles[0];

  const [isRecording, setIsRecording] = useState(false);
  const [activeTrip, setActiveTrip] = useState(null);
  const [trips, setTrips] = useState([]);
  const [hazards, setHazards] = useState([]);
  const [livePoints, setLivePoints] = useState([
    { latitude: 37.7749, longitude: -122.4194, speed_kmh: 45 },
    { latitude: 37.7765, longitude: -122.4178, speed_kmh: 52 },
    { latitude: 37.7790, longitude: -122.4150, speed_kmh: 58 },
    { latitude: 37.7812, longitude: -122.4125, speed_kmh: 40 },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const fetchedTrips = await api.getTrips();
        const fetchedHazards = await api.getHazards();
        setTrips(fetchedTrips);
        setHazards(fetchedHazards);
      } catch (err) {
        console.warn('API fallback for dashboard data', err);
      }
    };
    fetchData();
  }, []);

  const handleStartTrip = async () => {
    try {
      const trip = await api.createTrip("San Francisco City Circuit", "Financial District");
      setActiveTrip(trip);
      setIsRecording(true);
    } catch (err) {
      // Demo fallback
      setIsRecording(true);
      setActiveTrip({ id: 'demo-trip-123', title: 'Live Trip Recording...' });
    }
  };

  const handleEndTrip = async () => {
    if (activeTrip?.id) {
      try {
        await api.endTrip(activeTrip.id, "Embarcadero Pier");
      } catch (err) {
        console.warn('Ended demo trip');
      }
    }
    setIsRecording(false);
    setActiveTrip(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner & Recording Control */}
      <div className="bg-gradient-to-r from-indigo-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            DriveMemory Telematics Dashboard <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">AI Active</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Real-time GPS trip recorder, PostGIS spatial indexing & driving behavior scoring</p>
        </div>

        <div className="flex items-center gap-3">
          {!isRecording ? (
            <button
              onClick={handleStartTrip}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5 fill-current" /> Start GPS Recording
            </button>
          ) : (
            <button
              onClick={handleEndTrip}
              className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold flex items-center gap-2 shadow-lg shadow-rose-600/30 transition animate-pulse"
            >
              <Square className="w-5 h-5 fill-current" /> End & Score Trip
            </button>
          )}
        </div>
      </div>

      {/* Active Vehicle Specifications Card */}
      {primaryVehicle && (
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">{primaryVehicle.make} {primaryVehicle.model}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {primaryVehicle.fuel_type} ({primaryVehicle.year})
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Transmission: <strong className="text-slate-200">{primaryVehicle.transmission}</strong> • Tyre Size: <strong className="text-slate-200">{primaryVehicle.tyre_size}</strong> • Suspension: <strong className="text-slate-200">{primaryVehicle.suspension_type}</strong> • Avg Mileage: <strong className="text-slate-200">{primaryVehicle.average_mileage} km/l</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsGarageModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
          >
            <Sliders className="w-3.5 h-3.5" /> Manage Garage ({vehicles.length})
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Navigation className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Total Trips</p>
            <p className="text-2xl font-bold text-white mt-0.5">{trips.length || 14}</p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Distance Driven</p>
            <p className="text-2xl font-bold text-white mt-0.5">342.8 <span className="text-sm font-normal text-slate-400">km</span></p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Elevation Climb</p>
            <p className="text-2xl font-bold text-amber-400 mt-0.5">+142.5 <span className="text-sm font-normal text-slate-400">m</span></p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Est. Fuel Used</p>
            <p className="text-2xl font-bold text-white mt-0.5">18.4 <span className="text-sm font-normal text-slate-400">L</span></p>
          </div>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">AI Safety Score</p>
            <p className="text-2xl font-bold text-purple-400 mt-0.5">94.2 <span className="text-sm font-normal text-slate-400">/ 100</span></p>
          </div>
        </div>
      </div>

      {/* Main Content Split: Live Map & Driver Score Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" /> Active GPS Lineage Map
            </h2>
            <button
              onClick={() => setActiveTab('trips')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View Full Route Details &rarr;
            </button>
          </div>

          <div className="h-[420px]">
            <LiveMap telemetryPoints={livePoints} hazards={hazards} />
          </div>
        </div>

        <div>
          <DriverScoreCard score={94.2} />
        </div>
      </div>

      {/* Recent Trips Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Recent Recorded Trips</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 uppercase text-[11px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Trip Title</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Duration</th>
                <th className="p-3">Avg Speed</th>
                <th className="p-3">Safety Rating</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr className="hover:bg-slate-800/40 transition">
                <td className="p-3 font-semibold text-white">San Francisco City Circuit</td>
                <td className="p-3">18.4 km</td>
                <td className="p-3">28 mins</td>
                <td className="p-3">42 km/h</td>
                <td className="p-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    96.0
                  </span>
                </td>
                <td className="p-3 text-right">
                  <span className="text-xs text-slate-400">Completed</span>
                </td>
              </tr>
              <tr className="hover:bg-slate-800/40 transition">
                <td className="p-3 font-semibold text-white">Highway 101 Expressway Drive</td>
                <td className="p-3">45.2 km</td>
                <td className="p-3">38 mins</td>
                <td className="p-3">71 km/h</td>
                <td className="p-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    91.5
                  </span>
                </td>
                <td className="p-3 text-right">
                  <span className="text-xs text-slate-400">Completed</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
