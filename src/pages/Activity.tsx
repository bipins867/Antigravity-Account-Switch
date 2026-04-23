import React from 'react';
import { useStore } from '../context/StoreContext';
import { formatDate } from '../utils/date';
import { Activity as ActivityIcon, Plus, Edit2, Trash2, PlayCircle, RefreshCcw, AlertTriangle } from 'lucide-react';
import type { ActivityType } from '../types';

export const Activity: React.FC = () => {
  const { activity } = useStore();

  const getIconForType = (type: ActivityType) => {
    switch (type) {
      case 'ACCOUNT_ADDED': return <Plus size={16} className="text-green-500" />;
      case 'ACCOUNT_EDITED': return <Edit2 size={16} className="text-blue-500" />;
      case 'ACCOUNT_DELETED': return <Trash2 size={16} className="text-red-500" />;
      case 'ACCOUNT_CONSUMED': return <PlayCircle size={16} className="text-yellow-500" />;
      case 'SOFT_RESET': return <RefreshCcw size={16} className="text-purple-500" />;
      case 'HARD_RESET': return <AlertTriangle size={16} className="text-red-600" />;
      default: return <ActivityIcon size={16} />;
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Activity Log</h1>
        <p className="page-description">History of actions performed in the tracker.</p>
      </div>

      <div className="card max-w-4xl">
        {activity.length > 0 ? (
          <div className="flex flex-col relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700"></div>
            {activity.map((log) => (
              <div key={log.id} className="flex gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors relative z-10">
                <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border flex items-center justify-center shrink-0 z-10" style={{ borderColor: 'var(--border-color)' }}>
                  {getIconForType(log.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium">{log.type.replace('_', ' ')}</span>
                    <span className="text-xs text-muted whitespace-nowrap ml-4">{formatDate(log.timestamp)}</span>
                  </div>
                  {log.details && <p className="text-sm text-gray-600 dark:text-gray-300">{log.details}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted italic">
            No activity recorded yet.
          </div>
        )}
      </div>
    </div>
  );
};
