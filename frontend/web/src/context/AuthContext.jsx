import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isGarageModalOpen, setIsGarageModalOpen] = useState(false);

  // Initialize auth user profile & vehicles on load
  const loadUserData = async () => {
    const accessToken = localStorage.getItem('roadsense_access_token') || localStorage.getItem('roadsense_token');
    if (accessToken) {
      try {
        const profile = await api.getMyProfile();
        setUser(profile);
        setVehicles(profile.vehicles || []);
      } catch (err) {
        console.warn('Access token expired, attempting refresh token renewal...', err);
        const refreshToken = localStorage.getItem('roadsense_refresh_token');
        if (refreshToken) {
          try {
            const tokenRes = await api.refreshToken(refreshToken);
            localStorage.setItem('drivememory_access_token', tokenRes.access_token);
            localStorage.setItem('drivememory_refresh_token', tokenRes.refresh_token);
            const profile = await api.getMyProfile();
            setUser(profile);
            setVehicles(profile.vehicles || []);
          } catch (refreshErr) {
            console.warn('Refresh token failed, clearing session', refreshErr);
            logout();
          }
        } else {
          logout();
        }
      }
    } else {
      // Demo session fallback
      const demoUser = {
        id: "demo-user-123",
        email: "driver@roadsense.ai",
        full_name: "Alex Vance",
        role: "driver",
        is_verified: true,
        vehicles: [
          {
            id: "veh-1",
            user_id: "demo-user-123",
            make: "Tesla",
            model: "Model 3 Performance",
            year: 2024,
            transmission: "Single-Speed",
            tyre_size: "235/40 R19",
            suspension_type: "Double Wishbone",
            fuel_type: "Electric",
            average_mileage: 16.2,
            is_primary: true,
            created_at: new Date().toISOString()
          }
        ]
      };
      setUser(demoUser);
      setVehicles(demoUser.vehicles);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUserData();
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    localStorage.setItem('roadsense_access_token', res.access_token);
    localStorage.setItem('roadsense_refresh_token', res.refresh_token);
    await loadUserData();
    return res;
  };

  const register = async (email, password, full_name, role) => {
    const res = await api.register(email, password, full_name, role);
    localStorage.setItem('roadsense_access_token', res.access_token);
    localStorage.setItem('roadsense_refresh_token', res.refresh_token);
    await loadUserData();
    return res;
  };

  const logout = () => {
    localStorage.removeItem('drivememory_access_token');
    localStorage.removeItem('drivememory_refresh_token');
    localStorage.removeItem('drivememory_token');
    setUser(null);
    setVehicles([]);
  };

  // Vehicle garage management methods
  const addVehicle = async (vehicleData) => {
    try {
      const newV = await api.addVehicle(vehicleData);
      setVehicles(prev => [newV, ...prev]);
      return newV;
    } catch (err) {
      // Demo mode fallback
      const mockV = { id: `veh-${Date.now()}`, ...vehicleData, created_at: new Date().toISOString() };
      setVehicles(prev => [mockV, ...prev]);
      return mockV;
    }
  };

  const setPrimaryVehicle = async (vehicleId) => {
    try {
      await api.setPrimaryVehicle(vehicleId);
      setVehicles(prev => prev.map(v => ({ ...v, is_primary: v.id === vehicleId })));
    } catch (err) {
      setVehicles(prev => prev.map(v => ({ ...v, is_primary: v.id === vehicleId })));
    }
  };

  const deleteVehicle = async (vehicleId) => {
    try {
      await api.deleteVehicle(vehicleId);
      setVehicles(prev => prev.filter(v => v.id !== vehicleId));
    } catch (err) {
      setVehicles(prev => prev.filter(v => v.id !== vehicleId));
    }
  };

  const switchRole = (newRole) => {
    if (user) {
      setUser({ ...user, role: newRole });
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      vehicles,
      loading,
      login,
      register,
      logout,
      switchRole,
      addVehicle,
      setPrimaryVehicle,
      deleteVehicle,
      isAuthModalOpen,
      setIsAuthModalOpen,
      isGarageModalOpen,
      setIsGarageModalOpen
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
