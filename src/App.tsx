import React, { useState } from 'react';
import { StoreProvider } from './context/StoreContext';
import { AppShell } from './components/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Accounts } from './pages/Accounts';
import { Timeline } from './pages/Timeline';
import { Activity } from './pages/Activity';
import { Settings } from './pages/Settings';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'accounts': return <Accounts />;
      case 'timeline': return <Timeline />;
      case 'activity': return <Activity />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <AppShell currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </AppShell>
  );
};

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
