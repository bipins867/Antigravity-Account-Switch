import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { getStatus, formatTimeLeft, formatDate } from '../utils/date';
import { CheckCircle, AlertCircle, Clock, Database, RefreshCw } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { accounts } = useStore();

  const metrics = useMemo(() => {
    const total = accounts.length;
    let available = 0;
    let consumed = 0;
    let refreshingToday = 0;

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    accounts.forEach(acc => {
      const status = getStatus(acc.nextRefreshAt);
      if (status === 'Available') available++;
      else if (status === 'Consumed' || status === 'Refreshing Soon') consumed++;

      if (acc.nextRefreshAt && acc.nextRefreshAt > now && acc.nextRefreshAt < now + oneDayMs) {
        refreshingToday++;
      }
    });

    return { total, available, consumed, refreshingToday };
  }, [accounts]);

  const nextToRefresh = useMemo(() => {
    const consumedAccounts = accounts.filter(a => a.nextRefreshAt && a.nextRefreshAt > Date.now());
    if (consumedAccounts.length === 0) return null;
    return consumedAccounts.sort((a, b) => (a.nextRefreshAt || 0) - (b.nextRefreshAt || 0))[0];
  }, [accounts]);

  const recentlyConsumed = useMemo(() => {
    return [...accounts]
      .filter(a => a.lastConsumedAt)
      .sort((a, b) => (b.lastConsumedAt || 0) - (a.lastConsumedAt || 0))
      .slice(0, 3);
  }, [accounts]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">Overview of your Antigravity accounts.</p>
      </div>

      <div className="grid-cards mb-8">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full">
            <Database size={24} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Total Accounts</p>
            <h3 className="text-2xl font-bold">{metrics.total}</h3>
          </div>
        </div>
        
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Available</p>
            <h3 className="text-2xl font-bold">{metrics.available}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Consumed</p>
            <h3 className="text-2xl font-bold">{metrics.consumed}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 rounded-full">
            <RefreshCw size={24} />
          </div>
          <div>
            <p className="text-muted text-sm font-medium">Refreshing Today</p>
            <h3 className="text-2xl font-bold">{metrics.refreshingToday}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            Next to Refresh
          </h3>
          {nextToRefresh ? (
            <div className="p-4 border rounded-lg bg-input" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-input)' }}>
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold">{nextToRefresh.email}</span>
                <span className="badge badge-warning">Refreshing Soon</span>
              </div>
              {nextToRefresh.label && <div className="text-sm text-muted mb-3">{nextToRefresh.label}</div>}
              <div className="flex justify-between text-sm">
                <span className="text-muted">Time left:</span>
                <span className="font-medium text-primary">{formatTimeLeft(nextToRefresh.nextRefreshAt)}</span>
              </div>
            </div>
          ) : (
            <div className="text-muted italic">No accounts currently consumed.</div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-bold mb-4">Recently Consumed</h3>
          {recentlyConsumed.length > 0 ? (
            <div className="flex-col gap-3">
              {recentlyConsumed.map(acc => (
                <div key={acc.id} className="flex justify-between items-center py-2 border-b last:border-0" style={{ borderColor: 'var(--border-color)' }}>
                  <div>
                    <div className="font-medium">{acc.email}</div>
                    <div className="text-xs text-muted">{formatDate(acc.lastConsumedAt)}</div>
                  </div>
                  <span className="text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {acc.totalConsumptionCount} uses
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted italic">No usage history yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};
