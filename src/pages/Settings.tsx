import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Settings as SettingsIcon, AlertTriangle, RefreshCcw } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';

export const Settings: React.FC = () => {
  const { softReset, hardReset } = useStore();
  const [confirmType, setConfirmType] = useState<'soft' | 'hard' | null>(null);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-description">Manage app data and reset configurations.</p>
      </div>

      <div className="card max-w-2xl">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <SettingsIcon size={24} className="text-primary" />
          Data Management
        </h2>

        <div className="flex flex-col gap-8">
          <div>
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
              <RefreshCcw size={18} className="text-yellow-500" />
              Soft Reset
            </h3>
            <p className="text-muted text-sm mb-4">
              Clears all consumption data and makes all accounts available again immediately. 
              Your accounts and activity log will NOT be deleted.
            </p>
            <button className="btn btn-outline" onClick={() => setConfirmType('soft')}>
              Perform Soft Reset
            </button>
          </div>

          <div className="pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2 text-red-600">
              <AlertTriangle size={18} />
              Hard Reset
            </h3>
            <p className="text-muted text-sm mb-4">
              Completely wipes all data from local storage. 
              This will delete all accounts, history, and settings. This cannot be undone.
            </p>
            <button className="btn btn-danger" onClick={() => setConfirmType('hard')}>
              Perform Hard Reset
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmType === 'soft'}
        onClose={() => setConfirmType(null)}
        onConfirm={() => {
          softReset();
        }}
        title="Confirm Soft Reset"
        message="Are you sure you want to clear all consumption timestamps? All accounts will instantly become available again. Your account list will be preserved."
        confirmText="Soft Reset"
      />

      <ConfirmModal
        isOpen={confirmType === 'hard'}
        onClose={() => setConfirmType(null)}
        onConfirm={() => {
          hardReset();
          // Reload page to clear any remaining state
          window.location.reload();
        }}
        title="Confirm Hard Reset"
        message="DANGER: This will delete ALL accounts, activity logs, and settings from your browser. There is no recovery. Are you absolutely sure?"
        confirmText="Yes, Wipe Everything"
        isDanger={true}
      />
    </div>
  );
};
