import React from 'react';
import { TABS } from '../utils/constants';
import { useApp } from '../context/AppContext';
import './BottomNav.css';

/**
 * BottomNav — Mobile-style tab bar at the bottom of the screen
 * Props:
 *   activeTab   — currently selected tab id
 *   onTabChange — called with new tab id when user taps a tab
 */
export default function BottomNav({ activeTab, onTabChange }) {
  const { state } = useApp();

  // Count pending rewards to show a badge on the Customers tab
  const pendingRewards = state.customers.filter(
    (c) => c.purchases >= 10
  ).length;

  return (
    <nav className="bottom-nav">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
          aria-label={tab.label}
        >
          {/* Icon with optional badge */}
          <div className="nav-tab-icon-wrap">
            <span className="nav-tab-icon">{tab.icon}</span>
            {/* Show reward badge on Customers tab */}
            {tab.id === 'customers' && pendingRewards > 0 && (
              <span className="nav-badge">{pendingRewards}</span>
            )}
          </div>
          <span className="nav-tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
