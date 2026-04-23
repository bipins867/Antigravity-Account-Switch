export type AccountStatus = 'Available' | 'Consumed' | 'Refreshing Soon';

export interface Account {
  id: string; // UUID
  email: string;
  label: string;
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  lastConsumedAt: number | null; // timestamp
  nextRefreshAt: number | null; // timestamp
  totalConsumptionCount: number;
  notes: string;
}

export type ActivityType = 'ACCOUNT_ADDED' | 'ACCOUNT_EDITED' | 'ACCOUNT_DELETED' | 'ACCOUNT_CONSUMED' | 'SOFT_RESET' | 'HARD_RESET';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  accountId?: string;
  accountEmail?: string;
  timestamp: number;
  details?: string;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
}
