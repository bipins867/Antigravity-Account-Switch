import React, { useEffect } from 'react';
import { LayoutDashboard, Users, Activity, Settings as SettingsIcon, Clock, Moon, Sun } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface AppShellProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, currentView, onViewChange }) => {
  const { settings, updateSettings } = useStore();

  useEffect(() => {
    const isDark = 
      settings.theme === 'dark' || 
      (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [settings.theme]);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Users },
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="page-wrapper">
      <aside className="sidebar">
        <div className="app-title">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
            <span className="font-bold text-xl">A</span>
          </div>
          Antigravity Tracker
        </div>
        
        <nav className="nav-links-container flex-1 mt-6">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`nav-link w-full text-left ${currentView === item.id ? 'active' : ''}`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
          <button 
            onClick={toggleTheme}
            className="nav-link w-full text-left"
          >
            {settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            {settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
};
