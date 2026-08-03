const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => {
  const token = localStorage.getItem('roadsense_access_token') || localStorage.getItem('roadsense_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  async register(email, password, full_name, role = 'driver') {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name, role }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  async refreshToken(refreshTokenStr) {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshTokenStr }),
    });
    if (!res.ok) throw new Error('Token refresh failed');
    return res.json();
  },

  async forgotPassword(email) {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Forgot password request failed');
    return res.json();
  },

  async resetPassword(token, new_password) {
    const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Password reset failed');
    }
    return res.json();
  },

  async verifyEmail(token) {
    const res = await fetch(`${API_BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Email verification failed');
    }
    return res.json();
  },

  async getMyProfile() {
    const res = await fetch(`${API_BASE_URL}/users/me`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  // Comprehensive Analytics API
  async getComprehensiveAnalytics() {
    const res = await fetch(`${API_BASE_URL}/analytics/comprehensive`, {
      headers: getHeaders(),
    });
    if (!res.ok) return null;
    return res.json();
  },

  // Route Optimizer API
  async optimizeRoute(originLat, originLon, destLat, destLon, preferredMode = 'balanced', vehicleId = null) {
    const res = await fetch(`${API_BASE_URL}/routes/optimize`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        origin_latitude: originLat,
        origin_longitude: originLon,
        destination_latitude: destLat,
        destination_longitude: destLon,
        preferred_mode: preferredMode,
        vehicle_id: vehicleId
      }),
    });
    if (!res.ok) throw new Error('Route optimization request failed');
    return res.json();
  },

  // Road Memory Engine APIs
  async getRoadMemorySegments() {
    const res = await fetch(`${API_BASE_URL}/road-memory`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  },

  // Vehicle Garage APIs
  async getVehicles() {
    const res = await fetch(`${API_BASE_URL}/vehicles`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  },

  async addVehicle(vehicleData) {
    const res = await fetch(`${API_BASE_URL}/vehicles`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(vehicleData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to add vehicle');
    }
    return res.json();
  },

  async setPrimaryVehicle(vehicleId) {
    const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/set-primary`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to update primary vehicle');
    return res.json();
  },

  async deleteVehicle(vehicleId) {
    const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete vehicle');
    return true;
  },

  // Trips & Hazards
  async getTrips() {
    const res = await fetch(`${API_BASE_URL}/trips`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  },

  async createTrip(title, start_location_name) {
    const res = await fetch(`${API_BASE_URL}/trips`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ title, start_location_name }),
    });
    if (!res.ok) throw new Error('Could not create trip');
    return res.json();
  },

  async endTrip(tripId, end_location_name) {
    const res = await fetch(`${API_BASE_URL}/trips/${tripId}/end`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ end_location_name }),
    });
    if (!res.ok) throw new Error('Could not end trip');
    return res.json();
  },

  async getHazards() {
    const res = await fetch(`${API_BASE_URL}/hazards`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  },

  async reportHazard(hazard_type, severity, latitude, longitude, description) {
    const res = await fetch(`${API_BASE_URL}/hazards`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ hazard_type, severity, latitude, longitude, description }),
    });
    if (!res.ok) throw new Error('Failed to report road hazard');
    return res.json();
  },

  async getAdminMetrics() {
    const res = await fetch(`${API_BASE_URL}/admin/metrics`, {
      headers: getHeaders(),
    });
    if (!res.ok) return null;
    return res.json();
  },

  async getAdminUsers() {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  }
};
