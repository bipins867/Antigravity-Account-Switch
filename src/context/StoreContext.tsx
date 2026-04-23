import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Account, ActivityLog, ActivityType, Settings } from '../types';
import { STORAGE_KEYS, CURRENT_SCHEMA_VERSION } from '../utils/constants';
import { v4 as uuidv4 } from 'uuid';

interface StoreContextType {
  accounts: Account[];
  activity: ActivityLog[];
  settings: Settings;
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'lastConsumedAt' | 'nextRefreshAt' | 'totalConsumptionCount'>) => void;
  editAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  consumeAccount: (id: string) => void;
  bulkAddAccounts: (emails: string[]) => void;
  softReset: () => void;
  hardReset: () => void;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

const defaultSettings: Settings = { theme: 'system' };

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedAccounts = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      if (storedAccounts) setAccounts(JSON.parse(storedAccounts));

      const storedActivity = localStorage.getItem(STORAGE_KEYS.ACTIVITY);
      if (storedActivity) setActivity(JSON.parse(storedActivity));

      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) setSettings(JSON.parse(storedSettings));

      localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_SCHEMA_VERSION);
    } catch (e) {
      console.error('Failed to load from local storage', e);
    }
    setIsLoaded(true);
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(activity));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [accounts, activity, settings, isLoaded]);

  const logActivity = useCallback((type: ActivityType, details?: string, accountId?: string, accountEmail?: string) => {
    const newActivity: ActivityLog = {
      id: uuidv4(),
      type,
      accountId,
      accountEmail,
      timestamp: Date.now(),
      details,
    };
    setActivity(prev => [newActivity, ...prev].slice(0, 100)); // keep last 100
  }, []);

  const addAccount = useCallback((data: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'lastConsumedAt' | 'nextRefreshAt' | 'totalConsumptionCount'>) => {
    const newAccount: Account = {
      ...data,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastConsumedAt: null,
      nextRefreshAt: null,
      totalConsumptionCount: 0,
    };
    setAccounts(prev => [...prev, newAccount]);
    logActivity('ACCOUNT_ADDED', `Added account ${data.email}`, newAccount.id, data.email);
  }, [logActivity]);

  const editAccount = useCallback((id: string, updates: Partial<Account>) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, ...updates, updatedAt: Date.now() };
      }
      return acc;
    }));
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      logActivity('ACCOUNT_EDITED', `Edited account ${acc.email}`, id, acc.email);
    }
  }, [accounts, logActivity]);

  const deleteAccount = useCallback((id: string) => {
    const acc = accounts.find(a => a.id === id);
    setAccounts(prev => prev.filter(a => a.id !== id));
    if (acc) {
      logActivity('ACCOUNT_DELETED', `Deleted account ${acc.email}`, id, acc.email);
    }
  }, [accounts, logActivity]);

  const consumeAccount = useCallback((id: string) => {
    const now = Date.now();
    const nextRefresh = now + 7 * 24 * 60 * 60 * 1000;
    
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return {
          ...acc,
          lastConsumedAt: now,
          nextRefreshAt: nextRefresh,
          updatedAt: now,
          totalConsumptionCount: acc.totalConsumptionCount + 1,
        };
      }
      return acc;
    }));
    
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      logActivity('ACCOUNT_CONSUMED', `Consumed account ${acc.email}`, id, acc.email);
    }
  }, [accounts, logActivity]);

  const bulkAddAccounts = useCallback((emails: string[]) => {
    const now = Date.now();
    const newAccounts: Account[] = emails.map(email => ({
      id: uuidv4(),
      email,
      label: '',
      createdAt: now,
      updatedAt: now,
      lastConsumedAt: null,
      nextRefreshAt: null,
      totalConsumptionCount: 0,
      notes: '',
    }));
    
    setAccounts(prev => [...prev, ...newAccounts]);
    logActivity('ACCOUNT_ADDED', `Bulk added ${emails.length} accounts`);
  }, [logActivity]);

  const softReset = useCallback(() => {
    setAccounts(prev => prev.map(acc => ({
      ...acc,
      lastConsumedAt: null,
      nextRefreshAt: null,
      updatedAt: Date.now(),
    })));
    logActivity('SOFT_RESET', 'Performed soft reset (cleared all consumptions)');
  }, [logActivity]);

  const hardReset = useCallback(() => {
    setAccounts([]);
    setActivity([]);
    localStorage.clear();
    logActivity('HARD_RESET', 'Performed hard reset (wiped all data)');
  }, [logActivity]);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  if (!isLoaded) return null; // or a loading spinner

  return (
    <StoreContext.Provider value={{
      accounts,
      activity,
      settings,
      addAccount,
      editAccount,
      deleteAccount,
      consumeAccount,
      bulkAddAccounts,
      softReset,
      hardReset,
      updateSettings
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
