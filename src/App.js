import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import HomeTab from './components/HomeTab';
import ScannerTab from './components/ScannerTab';
import CustomersTab from './components/CustomersTab';
import HistoryTab from './components/HistoryTab';
import Confetti from './components/Confetti';
import './App.css';

// App wraps everything in the AppProvider (global state)
// and handles tab-based navigation
function AppInner() {
  const [activeTab, setActiveTab] = useState('home');

  // Render the correct page based on active tab
  const renderTab = () => {
    switch (activeTab) {
      case 'home':      return <HomeTab />;
      case 'scan':      return <ScannerTab />;
      case 'customers': return <CustomersTab />;
      case 'history':   return <HistoryTab />;
      default:          return <HomeTab />;
    }
  };

  return (
    <div className="app-shell">
      {/* Global confetti celebration overlay */}
      <Confetti />

      {/* Sticky top navigation bar */}
      <TopBar />

      {/* Main scrollable page content */}
      <main className="app-content">
        {renderTab()}
      </main>

      {/* Sticky bottom tab navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

// Export App with the Provider wrapping it
export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
