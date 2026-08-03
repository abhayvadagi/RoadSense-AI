import hashlib
import numpy as np
from datetime import datetime, timezone
from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from geoalchemy2.shape import from_shape
from shapely.geometry import LineString
from app.db.models import TelemetryPoint, RoadSegmentMemory, Vehicle
from app.core.logger import logger

class RoadMemoryEngine:
    @staticmethod
    def generate_segment_hash(start_lat: float, start_lon: float, end_lat: float, end_lon: float) -> str:
        """
        Grid-snaps coordinates to 0.002 degrees (~200m spatial grid) to generate consistent segment hashes.
        """
        snap_s_lat = round(start_lat, 3)
        snap_s_lon = round(start_lon, 3)
        snap_e_lat = round(end_lat, 3)
        snap_e_lon = round(end_lon, 3)
        
        raw_key = f"{snap_s_lat},{snap_s_lon}:{snap_e_lat},{snap_e_lon}"
        return hashlib.md5(raw_key.encode('utf-8')).hexdigest()

    @classmethod
    async def process_and_merge_trip_telemetry(
        cls, 
        trip_id: str, 
        telemetries: List[TelemetryPoint], 
        db: AsyncSession,
        vehicle: Vehicle = None
    ) -> List[RoadSegmentMemory]:
        """
        Segments trip telemetry into ~200m spatial road blocks, computes vibration RMS, 
        suspension impact G-forces, pothole severity, and merges data into persistent PostGIS road memory.
        """
        if not telemetries or len(telemetries) < 2:
            return []

        sorted_pts = sorted(telemetries, key=lambda p: p.timestamp)
        
        # Segment telemetries into chunks of ~5-10 points (200-400m segments)
        chunk_size = 5
        updated_segments = []

        for i in range(0, len(sorted_pts) - 1, chunk_size - 1):
            chunk = sorted_pts[i:i + chunk_size]
            if len(chunk) < 2:
                continue

            p_start = chunk[0]
            p_end = chunk[-1]

            seg_hash = cls.generate_segment_hash(
                p_start.latitude, p_start.longitude, p_end.latitude, p_end.longitude
            )

            # 1. Compute vibration RMS score (Root Mean Square of z-accelerometer)
            z_accels = np.array([abs(pt.accel_z or 0.0) for pt in chunk], dtype=float)
            vibration_rms = float(np.sqrt(np.mean(z_accels ** 2))) if len(z_accels) > 0 else 0.0

            # 2. Compute Suspension Impact Score (Peak G-force vector magnitude)
            g_forces = np.array([
                np.sqrt((pt.accel_x or 0.0)**2 + (pt.accel_y or 0.0)**2 + (pt.accel_z or 0.0)**2)
                for pt in chunk
            ], dtype=float)
            suspension_impact = float(np.max(g_forces)) if len(g_forces) > 0 else 0.0

            # 3. Detect Potholes & Speed Breakers on this segment
            potholes_found = int(np.sum(z_accels > 3.5))
            pothole_sev = float(min(10.0, np.max(z_accels) * 1.8)) if potholes_found > 0 else 0.0

            speed_breakers_found = int(np.sum((z_accels > 2.0) & (z_accels <= 3.5)))
            breaker_sev = float(min(10.0, np.mean(z_accels) * 1.5)) if speed_breakers_found > 0 else 0.0

            # 4. Calculate Road Smoothness Score (100 = Glass Smooth)
            smoothness_score = max(0.0, min(100.0, 100.0 - (vibration_rms * 15.0 + potholes_found * 10.0)))

            # 5. Average speed on segment & traffic delay
            speeds = [pt.speed_kmh for pt in chunk if pt.speed_kmh is not None]
            avg_speed_seg = float(np.mean(speeds)) if speeds else 45.0
            traffic_delay_sec = max(0.0, (60.0 - avg_speed_seg) * 0.8) # Delay vs 60km/h baseline

            # Create PostGIS LineString geometry
            coords = [(pt.longitude, pt.latitude) for pt in chunk]
            linestring_shape = LineString(coords)
            geom_val = from_shape(linestring_shape, srid=4326)

            # Check if segment already exists in PostGIS Road Memory
            res = await db.execute(
                select(RoadSegmentMemory).where(RoadSegmentMemory.segment_hash == seg_hash)
            )
            existing_seg = res.scalars().first()

            if existing_seg:
                # Merge observation using weighted moving average algorithm
                n = existing_seg.sample_trip_count
                w_old = n / (n + 1.0)
                w_new = 1.0 / (n + 1.0)

                existing_seg.pothole_count += potholes_found
                existing_seg.pothole_severity = max(existing_seg.pothole_severity, pothole_sev)
                existing_seg.speed_breaker_count += speed_breakers_found
                existing_seg.speed_breaker_severity = max(existing_seg.speed_breaker_severity, breaker_sev)

                existing_seg.road_smoothness_score = round(float(w_old * existing_seg.road_smoothness_score + w_new * smoothness_score), 1)
                existing_seg.vibration_score = round(float(w_old * existing_seg.vibration_score + w_new * vibration_rms), 2)
                existing_seg.suspension_impact_score = round(float(w_old * existing_seg.suspension_impact_score + w_new * suspension_impact), 2)
                existing_seg.average_speed = round(float(w_old * existing_seg.average_speed + w_new * avg_speed_seg), 1)
                existing_seg.traffic_delay = round(float(w_old * existing_seg.traffic_delay + w_new * traffic_delay_sec), 1)

                existing_seg.sample_trip_count += 1
                existing_seg.confidence_score = min(100.0, round(float(existing_seg.confidence_score + 5.0), 1))
                existing_seg.last_updated_at = datetime.now(timezone.utc)

                updated_segments.append(existing_seg)
            else:
                # Insert brand new road memory segment
                new_seg = RoadSegmentMemory(
                    segment_hash=seg_hash,
                    segment_name=f"Road Segment {seg_hash[:8]}",
                    start_latitude=p_start.latitude,
                    start_longitude=p_start.longitude,
                    end_latitude=p_end.latitude,
                    end_longitude=p_end.longitude,
                    pothole_count=potholes_found,
                    pothole_severity=pothole_sev,
                    speed_breaker_count=speed_breakers_found,
                    speed_breaker_severity=breaker_sev,
                    road_smoothness_score=round(smoothness_score, 1),
                    vibration_score=round(vibration_rms, 2),
                    suspension_impact_score=round(suspension_impact, 2),
                    average_speed=round(avg_speed_seg, 1),
                    traffic_delay=round(traffic_delay_sec, 1),
                    fuel_efficiency=18.5,
                    weather_impact="clear",
                    confidence_score=15.0,
                    sample_trip_count=1,
                    geometry=geom_val
                )
                db.add(new_seg)
                updated_segments.append(new_seg)

        await db.commit()
        logger.info(f"Road Memory Engine: Processed & merged {len(updated_segments)} road segments for trip {trip_id}.")
        return updated_segments
