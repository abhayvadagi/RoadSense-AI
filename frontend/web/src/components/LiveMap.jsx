import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export const LiveMap = ({ telemetryPoints = [], hazards = [], center = [37.7749, -122.4194], zoom = 13 }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet map if not already created
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView(center, zoom);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers & polylines
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    // Draw trip polyline if telemetry points are provided
    if (telemetryPoints.length > 0) {
      const latLngs = telemetryPoints.map(p => [p.latitude, p.longitude]);
      
      const polyline = L.polyline(latLngs, {
        color: '#6366f1',
        weight: 5,
        opacity: 0.8,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // Add Start Marker
      const start = latLngs[0];
      L.circleMarker(start, {
        radius: 8,
        fillColor: '#10b981',
        color: '#ffffff',
        weight: 2,
        fillOpacity: 1
      }).addTo(map).bindPopup('<b>Trip Start</b>');

      // Add Current / End Marker
      const end = latLngs[latLngs.length - 1];
      L.circleMarker(end, {
        radius: 9,
        fillColor: '#3b82f6',
        color: '#ffffff',
        weight: 3,
        fillOpacity: 1
      }).addTo(map).bindPopup(`<b>Current Vehicle Position</b><br/>Speed: ${telemetryPoints[telemetryPoints.length - 1].speed_kmh || 0} km/h`);

      map.fitBounds(polyline.getBounds(), { padding: [30, 30] });
    }

    // Add Road Hazard Markers
    hazards.forEach(h => {
      const color = h.severity === 'critical' || h.severity === 'high' ? '#ef4444' : '#f59e0b';
      L.circleMarker([h.latitude, h.longitude], {
        radius: 7,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.9
      }).addTo(map).bindPopup(
        `<b>Hazard: ${h.hazard_type.replace('_', ' ').toUpperCase()}</b><br/>Severity: ${h.severity}<br/>${h.description || ''}`
      );
    });

  }, [telemetryPoints, hazards, center, zoom]);

  return (
    <div className="w-full h-full min-h-[350px] rounded-2xl overflow-hidden border border-slate-800 shadow-xl relative">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
    </div>
  );
};
