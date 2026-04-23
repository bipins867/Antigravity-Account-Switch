import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { getStatus, formatTimeLeft, formatDate } from '../utils/date';
import { Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import type { Account } from '../types';

export const Timeline: React.FC = () => {
  const { accounts } = useStore();

  const groupedAccounts = useMemo(() => {
    const groups = {
      readyNow: [] as Account[],
      refreshingToday: [] as Account[],
      refreshingTomorrow: [] as Account[],
      laterThisWeek: [] as Account[],
    };

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    accounts.forEach(acc => {
      const status = getStatus(acc.nextRefreshAt);
      if (status === 'Available') {
        groups.readyNow.push(acc);
      } else if (acc.nextRefreshAt) {
        const diffMs = acc.nextRefreshAt - now;
        if (diffMs <= oneDayMs) {
          groups.refreshingToday.push(acc);
        } else if (diffMs <= 2 * oneDayMs) {
          groups.refreshingTomorrow.push(acc);
        } else {
          groups.laterThisWeek.push(acc);
        }
      }
    });

    // Sort each group by next refresh time
    const sortByRefresh = (a: Account, b: Account) => (a.nextRefreshAt || 0) - (b.nextRefreshAt || 0);
    groups.readyNow.sort(sortByRefresh);
    groups.refreshingToday.sort(sortByRefresh);
    groups.refreshingTomorrow.sort(sortByRefresh);
    groups.laterThisWeek.sort(sortByRefresh);

    return groups;
  }, [accounts]);

  const Section = ({ title, icon: Icon, accountsList, emptyMsg }: any) => (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Icon size={24} className="text-primary" />
        {title} <span className="text-sm font-normal text-muted ml-2">({accountsList.length})</span>
      </h2>
      {accountsList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {accountsList.map((acc: Account) => (
            <div key={acc.id} className="card p-4 flex flex-col justify-between">
              <div>
                <div className="font-semibold mb-1">{acc.email}</div>
                {acc.label && <div className="text-sm text-muted mb-2">{acc.label}</div>}
              </div>
              <div className="mt-4 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Status:</span>
                  <span className="font-medium">{formatTimeLeft(acc.nextRefreshAt)}</span>
                </div>
                {acc.nextRefreshAt && getStatus(acc.nextRefreshAt) !== 'Available' && (
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-muted">Exact:</span>
                    <span>{formatDate(acc.nextRefreshAt)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 border border-dashed rounded-xl text-center text-muted" style={{ borderColor: 'var(--border-color)' }}>
          {emptyMsg}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Timeline & Insights</h1>
        <p className="page-description">Visual clarity on when your quotas renew.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Section 
          title="Ready Now" 
          icon={CheckCircle} 
          accountsList={groupedAccounts.readyNow} 
          emptyMsg="No accounts are currently available." 
        />
        <Section 
          title="Refreshing Today" 
          icon={Clock} 
          accountsList={groupedAccounts.refreshingToday} 
          emptyMsg="No accounts refreshing in the next 24 hours." 
        />
        <Section 
          title="Refreshing Tomorrow" 
          icon={Calendar} 
          accountsList={groupedAccounts.refreshingTomorrow} 
          emptyMsg="No accounts refreshing tomorrow." 
        />
        <Section 
          title="Later This Week" 
          icon={AlertCircle} 
          accountsList={groupedAccounts.laterThisWeek} 
          emptyMsg="No accounts refreshing later this week." 
        />
      </div>
    </div>
  );
};
