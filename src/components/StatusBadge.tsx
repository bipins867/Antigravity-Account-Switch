import React from 'react';
import type { AccountStatus } from '../types';

interface StatusBadgeProps {
  status: AccountStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let badgeClass = 'badge-neutral';
  
  switch (status) {
    case 'Available':
      badgeClass = 'badge-success';
      break;
    case 'Refreshing Soon':
      badgeClass = 'badge-warning';
      break;
    case 'Consumed':
      badgeClass = 'badge-neutral';
      break;
  }

  return (
    <span className={`badge ${badgeClass}`}>
      {status}
    </span>
  );
};
