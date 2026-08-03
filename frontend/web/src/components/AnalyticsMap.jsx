import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Polyline, Popup, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

export const AnalyticsMap = ({ activeLayer = 'road_quality', heatmapData }) => {
  const center = [37.7749, -122.4194];

  const qualitySegments = heatmapData?.road_quality || [
    { points: [[37.7749, -122.4194], [37.7770, -122.4170]], color: '#10b981', label: 'Glass Smooth (96.5 pts)' },
    { points: [[37.7770, -122.4170], [37.7800, -122.4130]], color: '#f59e0b', label: 'Moderate Bumps (72.4 pts)' },
    { points: [[37.7800, -122.4130], [37.7850, -122.4080]], color: '#f43f5e', label: 'Pothole Surface Damage (64.0 pts)' }
  ];

  const suspensionImpacts = heatmapData?.suspension_impact || [
    { lat: 37.7780, lon: -122.4160, g_force: 4.85, radius: 180, color: '#f43f5e', label: 'Severe Impact: 4.85 G Peak' },
    { lat: 37.7710, lon: -122.4220, g_force: 2.80, radius: 120, color: '#f59e0b', label: 'Moderate Bump: 2.80 G Peak' }
  ];

  const fuelEfficiencyPts = heatmapData?.fuel_efficiency || [
    { lat: 37.7749, lon: -122.4194, kml: 19.5, radius: 150, color: '#10b981', label: 'High Economy: 19.5 km/l' },
    { lat: 37.7780, lon: -122.4160, kml: 14.2, radius: 150, color: '#3b82f6', label: 'City Traffic: 14.2 km/l' }
  ];

  const potholeDensities = heatmapData?.pothole_density || [
    { lat: 37.7780, lon: -122.4160, count: 4, radius: 220, color: '#f43f5e', label: 'Pothole Cluster: 4 Severe Potholes' },
    { lat: 37.7750, lon: -122.4180, count: 2, radius: 140, color: '#f59e0b', label: 'Pothole Cluster: 2 Moderate Potholes' }
  ];

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapRecenter center={center} />

        {/* Layer 1: Road Quality Polylines */}
        {activeLayer === 'road_quality' && qualitySegments.map((seg, idx) => (
          <Polyline
            key={idx}
            positions={seg.points}
            pathOptions={{ color: seg.color, weight: 6, opacity: 0.9 }}
          >
            <Popup>{seg.label}</Popup>
          </Polyline>
        ))}

        {/* Layer 2: Suspension Impact Circles */}
        {activeLayer === 'suspension_impact' && suspensionImpacts.map((imp, idx) => (
          <Circle
            key={idx}
            center={[imp.lat, imp.lon]}
            radius={imp.radius}
            pathOptions={{ color: imp.color, fillColor: imp.color, fillOpacity: 0.4, weight: 2 }}
          >
            <Popup>{imp.label}</Popup>
          </Circle>
        ))}

        {/* Layer 3: Fuel Efficiency Heatmap */}
        {activeLayer === 'fuel_efficiency' && fuelEfficiencyPts.map((fuel, idx) => (
          <Circle
            key={idx}
            center={[fuel.lat, fuel.lon]}
            radius={fuel.radius}
            pathOptions={{ color: fuel.color, fillColor: fuel.color, fillOpacity: 0.35, weight: 2 }}
          >
            <Popup>{fuel.label}</Popup>
          </Circle>
        ))}

        {/* Layer 4: Pothole Density Heatmap */}
        {activeLayer === 'pothole_density' && potholeDensities.map((pot, idx) => (
          <Circle
            key={idx}
            center={[pot.lat, pot.lon]}
            radius={pot.radius}
            pathOptions={{ color: pot.color, fillColor: pot.color, fillOpacity: 0.5, weight: 3 }}
          >
            <Popup>{pot.label}</Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
};
