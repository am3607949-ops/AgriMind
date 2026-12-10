import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LandingPage } from './components/landing/LandingPage';
import { AuthModal } from './components/auth/AuthModal';
import { FarmerDashboard } from './components/farmer/FarmerDashboard';
import { FactoryDashboard } from './components/factory/FactoryDashboard';
import { SmartMatchingView } from './components/matching/SmartMatchingView';
import { DataAnalysisStudio } from './components/studio/DataAnalysisStudio';
import { AgriculturalAIView } from './components/intelligence/AgriculturalAIView';
import { OrdersView } from './components/orders/OrdersView';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const MainLayout: React.FC = () => {
  const { user } = useAuth();
  const { isRTL } = useLanguage();

  const [activeTab, setActiveTab] = useState<string>('landing');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col font-sans ${isRTL ? 'text-right' : 'text-left'}`}>
      
      {/* Top Navbar */}
      <Navbar
        onOpenAuth={handleOpenAuth}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex-1 flex overflow-hidden">
        
        {/* Modern Sidebar (Visible on all tabs) */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Dynamic Main Page Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          {activeTab === 'landing' && (
            <LandingPage
              onOpenAuth={handleOpenAuth}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'farmer' && (
            <FarmerDashboard
              onNavigateToMatching={() => setActiveTab('matching')}
            />
          )}

          {activeTab === 'factory' && (
            <FactoryDashboard
              onNavigateToMatching={() => setActiveTab('matching')}
            />
          )}

          {activeTab === 'matching' && (
            <SmartMatchingView
              onOrderCreated={() => setActiveTab('orders')}
            />
          )}

          {activeTab === 'studio' && (
            <DataAnalysisStudio />
          )}

          {activeTab === 'intelligence' && (
            <AgriculturalAIView />
          )}

          {activeTab === 'orders' && (
            <OrdersView />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}

          {activeTab === 'admin' && (
            <AdminDashboard />
          )}
        </main>

      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
        onSuccessRedirect={(tab) => setActiveTab(tab)}
      />

    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
