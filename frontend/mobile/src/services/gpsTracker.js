import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_TELEMETRY_KEY = 'drivememory_offline_queue';

export const gpsTracker = {
  /**
   * Battery-Efficient Adaptive Location Sampling Configuration
   * Dynamically calculates optimal sampling interval and distance threshold.
   */
  getSamplingConfig(currentSpeedKmh) {
    if (currentSpeedKmh > 50) {
      // High speed: 2s interval, 10m distance filter
      return { intervalMs: 2000, distanceFilterMeters: 10, mode: 'HIGH_ACCURACY' };
    } else if (currentSpeedKmh > 15) {
      // Moderate speed: 3s interval, 15m distance filter
      return { intervalMs: 3000, distanceFilterMeters: 15, mode: 'BALANCED' };
    } else {
      // Slow / Traffic / Idle: 5s interval, 25m distance filter to conserve battery
      return { intervalMs: 5000, distanceFilterMeters: 25, mode: 'BATTERY_SAVER' };
    }
  },

  /**
   * Save a telemetry coordinate locally when offline
   */
  async saveOfflinePoint(point) {
    try {
      const currentQueue = await this.getOfflineQueue();
      currentQueue.push(point);
      await AsyncStorage.setItem(OFFLINE_TELEMETRY_KEY, JSON.stringify(currentQueue));
      return currentQueue.length;
    } catch (e) {
      console.warn('Failed to save point locally:', e);
      return 0;
    }
  },

  /**
   * Get queue of recorded offline points
   */
  async getOfflineQueue() {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_TELEMETRY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Clear offline points after successfully syncing with FastAPI backend
   */
  async clearOfflineQueue() {
    try {
      await AsyncStorage.removeItem(OFFLINE_TELEMETRY_KEY);
    } catch (e) {
      console.warn('Error clearing offline queue:', e);
    }
  },

  /**
   * Batch synchronize offline trip points to backend API
   */
  async syncOfflineData(apiUploadFunction, tripId) {
    const queue = await this.getOfflineQueue();
    if (queue.length === 0) return { synced: 0 };

    try {
      await apiUploadFunction(tripId, queue);
      await this.clearOfflineQueue();
      return { synced: queue.length };
    } catch (e) {
      console.warn('Offline sync failed, will retry when reconnected:', e);
      return { synced: 0, pending: queue.length };
    }
  }
};
