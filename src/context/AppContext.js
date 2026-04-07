import React, { createContext, useContext, useReducer, useEffect } from 'react';
import {
  genId, genEventId, loadFromStorage, saveToStorage, playBeep
} from '../utils/helpers';
import {
  REWARD_THRESHOLD, STORAGE_KEYS, EVENT_TYPES, MAX_HISTORY
} from '../utils/constants';

// ── Create Context ──────────────────────────────────────────
const AppContext = createContext(null);

// ── Initial State ───────────────────────────────────────────
const initialState = {
  customers: loadFromStorage(STORAGE_KEYS.CUSTOMERS, []),
  history:   loadFromStorage(STORAGE_KEYS.HISTORY, []),
  darkMode:  loadFromStorage(STORAGE_KEYS.THEME, true),
  confetti:  false,
};

// ── Reducer ─────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    // Add a new customer
    case 'ADD_CUSTOMER': {
      const { name, phone } = action.payload;
      const newCustomer = {
        id:             genId(),
        name,
        phone:          phone || '',
        purchases:      0,
        totalPurchases: 0,
        createdAt:      Date.now(),
        lastScan:       null,
      };
      const joinEvent = {
        id:         genEventId(),
        customerId: newCustomer.id,
        type:       EVENT_TYPES.JOIN,
        note:       `${name} joined as a new customer`,
        ts:         Date.now(),
      };
      return {
        ...state,
        customers: [newCustomer, ...state.customers],
        history:   [joinEvent, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    // Record a purchase scan
    case 'RECORD_SCAN': {
      const { customerId } = action.payload;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) return state;

      const newPurchases = customer.purchases + 1;
      const isReward = newPurchases >= REWARD_THRESHOLD;

      const updatedCustomers = state.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              purchases:      newPurchases,
              totalPurchases: (c.totalPurchases || 0) + 1,
              lastScan:       Date.now(),
            }
          : c
      );

      const scanEvent = {
        id:         genEventId(),
        customerId,
        type:       isReward ? EVENT_TYPES.REWARD : EVENT_TYPES.SCAN,
        note:       isReward
          ? `${customer.name} earned a reward! 🏆`
          : `${customer.name} — purchase #${newPurchases}`,
        ts: Date.now(),
      };

      return {
        ...state,
        customers: updatedCustomers,
        history:   [scanEvent, ...state.history].slice(0, MAX_HISTORY),
        confetti:  isReward,
      };
    }

    // Give reward and reset counter
    case 'GIVE_REWARD': {
      const { customerId } = action.payload;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) return state;

      const event = {
        id:         genEventId(),
        customerId,
        type:       EVENT_TYPES.REWARD,
        note:       `${customer.name} — reward given & counter reset`,
        ts:         Date.now(),
      };

      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === customerId ? { ...c, purchases: 0 } : c
        ),
        history: [event, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    // Admin: manually reset a customer's counter
    case 'RESET_CUSTOMER': {
      const { customerId } = action.payload;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) return state;

      const event = {
        id:         genEventId(),
        customerId,
        type:       EVENT_TYPES.RESET,
        note:       `${customer.name} — count reset by admin`,
        ts:         Date.now(),
      };

      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === customerId ? { ...c, purchases: 0 } : c
        ),
        history: [event, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    // Delete a customer entirely
    case 'DELETE_CUSTOMER': {
      const { customerId } = action.payload;
      return {
        ...state,
        customers: state.customers.filter((c) => c.id !== customerId),
        history:   state.history.filter((h) => h.customerId !== customerId),
      };
    }

    // Toggle dark/light mode
    case 'TOGGLE_THEME':
      return { ...state, darkMode: !state.darkMode };

    // Dismiss confetti
    case 'DISMISS_CONFETTI':
      return { ...state, confetti: false };

    default:
      return state;
  }
}

// ── Provider ─────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Persist customers to localStorage whenever they change
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CUSTOMERS, state.customers);
  }, [state.customers]);

  // Persist history
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.HISTORY, state.history);
  }, [state.history]);

  // Apply dark/light class to body and save preference
  useEffect(() => {
    document.body.className = state.darkMode ? '' : 'light';
    saveToStorage(STORAGE_KEYS.THEME, state.darkMode);
  }, [state.darkMode]);

  // ── Action creators (wraps dispatch for convenience) ──
  const actions = {
    addCustomer:    (name, phone) =>
      dispatch({ type: 'ADD_CUSTOMER', payload: { name, phone } }),

    recordScan:     (customerId) => {
      dispatch({ type: 'RECORD_SCAN', payload: { customerId } });
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) return null;
      const newPurchases = customer.purchases + 1;
      const isReward = newPurchases >= REWARD_THRESHOLD;
      playBeep(isReward ? 'reward' : 'success');
      return { customer, newPurchases, isReward };
    },

    giveReward:     (customerId) =>
      dispatch({ type: 'GIVE_REWARD', payload: { customerId } }),

    resetCustomer:  (customerId) =>
      dispatch({ type: 'RESET_CUSTOMER', payload: { customerId } }),

    deleteCustomer: (customerId) =>
      dispatch({ type: 'DELETE_CUSTOMER', payload: { customerId } }),

    toggleTheme:    () => dispatch({ type: 'TOGGLE_THEME' }),
    dismissConfetti:() => dispatch({ type: 'DISMISS_CONFETTI' }),
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

// ── Custom hook ──────────────────────────────────────────────
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
