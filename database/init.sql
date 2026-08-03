-- RoadSense AI Database Setup Script
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Log PostGIS version to verify installation
SELECT PostGIS_Full_Version();
