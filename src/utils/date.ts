import { format, isPast } from 'date-fns';

export function getStatus(nextRefreshAt: number | null): 'Available' | 'Consumed' | 'Refreshing Soon' {
  if (!nextRefreshAt) return 'Available';
  
  if (isPast(nextRefreshAt)) return 'Available';
  
  const msLeft = nextRefreshAt - Date.now();
  // If less than 24 hours left
  if (msLeft > 0 && msLeft <= 24 * 60 * 60 * 1000) {
    return 'Refreshing Soon';
  }
  
  return 'Consumed';
}

export function formatTimeLeft(nextRefreshAt: number | null): string {
  if (!nextRefreshAt) return 'Ready now';
  if (isPast(nextRefreshAt)) return 'Ready now';
  
  // Format like "2d 4h left" or "Refreshes in 3h"
  const now = Date.now();
  const diffMs = nextRefreshAt - now;
  
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (days > 0) {
    return `${days}d ${hours}h left`;
  }
  
  if (hours > 0) {
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `Refreshes in ${hours}h ${mins}m`;
  }
  
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `Refreshes in ${mins}m`;
}

export function formatDate(timestamp: number | null): string {
  if (!timestamp) return 'Never';
  return format(timestamp, 'MMM d, yyyy h:mm a');
}

export function getNextRefreshDate(consumedAt: number): number {
  // Wait, I made a typo in constants import, let's fix that inline
  return consumedAt + 7 * 24 * 60 * 60 * 1000;
}
