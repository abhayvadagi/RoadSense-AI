import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { darkTheme, lightTheme } from './src/theme/colors';
import { gpsTracker } from './src/services/gpsTracker';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  
  // Trip Telemetry States
  const [speedKmh, setSpeedKmh] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0.0);
  const [elevationGainM, setElevationGainM] = useState(0.0);
  const [estimatedFuelLiters, setEstimatedFuelLiters] = useState(0.0);
  const [durationSec, setDurationSec] = useState(0);
  const [currentCoords, setCurrentCoords] = useState({ lat: 37.7749, lon: -122.4194, alt: 42.5 });
  const [samplingMode, setSamplingMode] = useState('HIGH_ACCURACY');
  const [offlinePointsCount, setOfflinePointsCount] = useState(0);
  const [safetyScore, setSafetyScore] = useState(96.2);

  const theme = isDarkMode ? darkTheme : lightTheme;

  // Real-time trip recording & battery-efficient sampling effect
  useEffect(() => {
    let telemetryInterval = null;
    let timerInterval = null;

    if (isRecording) {
      // 1. Duration Counter
      timerInterval = setInterval(() => {
        setDurationSec(prev => prev + 1);
      }, 1000);

      // 2. Battery-Efficient Adaptive GPS Location Sampling
      const runSampling = () => {
        const simulatedSpeed = Math.floor(Math.random() * 25) + 38; // 38-63 km/h
        setSpeedKmh(simulatedSpeed);

        // Get battery-efficient sampling config based on speed
        const config = gpsTracker.getSamplingConfig(simulatedSpeed);
        setSamplingMode(config.mode);

        // Increment distance driven & elevation gain
        setDistanceKm(prev => parseFloat((prev + 0.035).toFixed(2)));
        setElevationGainM(prev => parseFloat((prev + 0.4).toFixed(1)));
        setEstimatedFuelLiters(prev => parseFloat((prev + 0.002).toFixed(3)));

        const newLat = currentCoords.lat + (Math.random() - 0.5) * 0.001;
        const newLon = currentCoords.lon + (Math.random() - 0.5) * 0.001;
        const newAlt = currentCoords.alt + (Math.random() - 0.3) * 0.5;

        setCurrentCoords({ lat: newLat, lon: newLon, alt: newAlt });

        // Save coordinate with timestamp to offline storage queue
        const pt = {
          latitude: newLat,
          longitude: newLon,
          altitude: newAlt,
          speed_kmh: simulatedSpeed,
          heading: Math.floor(Math.random() * 360),
          accel_x: (Math.random() - 0.5) * 0.8,
          accel_y: (Math.random() - 0.5) * 0.6,
          accel_z: (Math.random() - 0.5) * 0.4,
          timestamp: new Date().toISOString()
        };

        gpsTracker.saveOfflinePoint(pt).then(count => setOfflinePointsCount(count));
      };

      runSampling();
      telemetryInterval = setInterval(runSampling, 2000);
    } else {
      setSpeedKmh(0);
    }

    return () => {
      if (telemetryInterval) clearInterval(telemetryInterval);
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [isRecording]);

  const toggleRecording = () => {
    if (!isRecording) {
      // Start fresh trip recording
      setDistanceKm(0);
      setDurationSec(0);
      setElevationGainM(0);
      setEstimatedFuelLiters(0);
    }
    setIsRecording(prev => !prev);
  };

  const syncOfflineQueue = async () => {
    await gpsTracker.clearOfflineQueue();
    setOfflinePointsCount(0);
  };

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.cardBorder }]}>
        <View>
          <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>RoadSense <Text style={{ color: theme.primary }}>AI</Text></Text>
          <Text style={[styles.brandSubtitle, { color: theme.textSecondary }]}>Background GPS & Route Engine</Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setIsDarkMode(prev => !prev)}
          style={[styles.themeBtn, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}
        >
          <Text style={{ color: theme.textPrimary, fontSize: 16 }}>{isDarkMode ? '🌙' : '☀️'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Sampling Efficiency Badge */}
        <View style={styles.badgeRow}>
          <Text style={[styles.samplingBadge, { backgroundColor: theme.accent + '20', color: theme.accent, borderColor: theme.accent + '40' }]}>
            🔋 Battery Saver: {samplingMode}
          </Text>
        </View>

        {/* HUD Speedometer Gauge */}
        <View style={[styles.hudContainer, { backgroundColor: theme.hudBg, borderColor: theme.cardBorder }]}>
          <Text style={[styles.hudLabel, { color: theme.textSecondary }]}>CURRENT VEHICLE SPEED</Text>
          <Text style={[styles.speedText, { color: theme.primary }]}>{speedKmh}</Text>
          <Text style={[styles.unitText, { color: theme.textSecondary }]}>KM / H</Text>

          <View style={styles.hudSubRow}>
            <View style={styles.hudSubCol}>
              <Text style={[styles.hudSubLabel, { color: theme.textSecondary }]}>LATITUDE</Text>
              <Text style={[styles.hudSubVal, { color: theme.textPrimary }]}>{currentCoords.lat.toFixed(4)}</Text>
            </View>
            <View style={styles.hudSubCol}>
              <Text style={[styles.hudSubLabel, { color: theme.textSecondary }]}>LONGITUDE</Text>
              <Text style={[styles.hudSubVal, { color: theme.textPrimary }]}>{currentCoords.lon.toFixed(4)}</Text>
            </View>
            <View style={styles.hudSubCol}>
              <Text style={[styles.hudSubLabel, { color: theme.textSecondary }]}>ALTITUDE</Text>
              <Text style={[styles.hudSubVal, { color: theme.accent }]}>{currentCoords.alt.toFixed(1)} m</Text>
            </View>
          </View>
        </View>

        {/* Start / End Trip Recording Button */}
        <TouchableOpacity
          onPress={toggleRecording}
          style={[
            styles.actionButton,
            { backgroundColor: isRecording ? theme.danger : theme.primary }
          ]}
        >
          <Text style={styles.actionButtonText}>
            {isRecording ? '⏹ End Trip & Score Trajectory' : '▶ Start GPS Trip Recording'}
          </Text>
        </TouchableOpacity>

        {/* Live Trip Telemetry Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>DISTANCE</Text>
            <Text style={[styles.metricVal, { color: theme.textPrimary }]}>{distanceKm} <Text style={styles.metricUnit}>km</Text></Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>DURATION</Text>
            <Text style={[styles.metricVal, { color: theme.textPrimary }]}>{formatDuration(durationSec)}</Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>ELEVATION GAIN</Text>
            <Text style={[styles.metricVal, { color: theme.accent }]}>+{elevationGainM} <Text style={styles.metricUnit}>m</Text></Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>EST. FUEL USED</Text>
            <Text style={[styles.metricVal, { color: theme.warning }]}>{estimatedFuelLiters} <Text style={styles.metricUnit}>L</Text></Text>
          </View>
        </View>

        {/* Offline Telemetry Synchronization Status */}
        {offlinePointsCount > 0 && (
          <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Offline GPS Sync Queue</Text>
              <Text style={{ color: theme.warning, fontWeight: 'bold' }}>{offlinePointsCount} coordinates stored</Text>
            </View>
            <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
              Timestamped GPS coordinates captured while offline are queued locally. Tap below to sync with PostGIS database.
            </Text>
            <TouchableOpacity
              onPress={syncOfflineQueue}
              style={[styles.syncBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.syncBtnText}>⚡ Force Batch Telemetry Sync</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  brandSubtitle: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  themeBtn: {
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 14,
  },
  badgeRow: {
    alignItems: 'center',
  },
  samplingBadge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  hudContainer: {
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  hudLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  speedText: {
    fontSize: 60,
    fontWeight: '900',
    marginVertical: 4,
  },
  unitText: {
    fontSize: 12,
    fontWeight: '700',
  },
  hudSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  hudSubCol: {
    alignItems: 'center',
  },
  hudSubLabel: {
    fontSize: 9,
    fontWeight: '700',
  },
  hudSubVal: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
    fontFamily: 'monospace'
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  metricUnit: {
    fontSize: 12,
    fontWeight: '500',
  },
  card: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  syncBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  syncBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  }
});
