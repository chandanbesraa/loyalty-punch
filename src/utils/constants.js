// ============================================================
// CONSTANTS — App-wide configuration values
// ============================================================

/** Number of purchases required to earn a reward */
export const REWARD_THRESHOLD = 10;

/** localStorage keys */
export const STORAGE_KEYS = {
  CUSTOMERS: 'loyaltypunch_customers',
  HISTORY:   'loyaltypunch_history',
  THEME:     'loyaltypunch_theme',
};

/** History event types */
export const EVENT_TYPES = {
  SCAN:   'scan',
  REWARD: 'reward',
  RESET:  'reset',
  JOIN:   'join',
};

/** Tab definitions used by the bottom nav */
export const TABS = [
  { id: 'home',      icon: '🏠', label: 'Home' },
  { id: 'scan',      icon: '📷', label: 'Scan' },
  { id: 'customers', icon: '👥', label: 'Customers' },
  { id: 'history',   icon: '📋', label: 'History' },
];

/** Max history entries to keep in storage */
export const MAX_HISTORY = 300;
