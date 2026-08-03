import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { VehicleGarage } from './components/VehicleGarage';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { TripsPage } from './pages/TripsPage';
import { HazardsPage } from './pages/HazardsPage';
import { RoadMemoryPage } from './pages/RoadMemoryPage';
import { RouteOptimizerPage } from './pages/RouteOptimizerPage';
import { PredictiveMaintenancePage } from './pages/PredictiveMaintenancePage';
import { ComprehensiveAnalyticsPage } from './pages/ComprehensiveAnalyticsPage';

function AppContent() {
  const [activeTab, setActiveTab] = useState('user');
  const { isAuthModalOpen, setIsAuthModalOpen, isGarageModalOpen, setIsGarageModalOpen } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'user' && <UserDashboard setActiveTab={setActiveTab} />}
          {activeTab === 'analytics' && <ComprehensiveAnalyticsPage />}
          {activeTab === 'admin' && <AdminDashboard />}
          {activeTab === 'trips' && <TripsPage />}
          {activeTab === 'predictive-maintenance' && <PredictiveMaintenancePage />}
          {activeTab === 'route-optimizer' && <RouteOptimizerPage />}
          {activeTab === 'road-memory' && <RoadMemoryPage />}
          {activeTab === 'hazards' && <HazardsPage />}
        </main>
      </div>

      {/* Auth & Garage Dialog Modals */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <VehicleGarage isOpen={isGarageModalOpen} onClose={() => setIsGarageModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
