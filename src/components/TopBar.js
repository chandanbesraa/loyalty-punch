import React from 'react';
import { useApp } from '../context/AppContext';
import './TopBar.css';

/**
 * TopBar — Sticky top navigation bar
 * Shows app logo and theme toggle button
 */
export default function TopBar() {
  const { state, actions } = useApp();

  return (
    <header className="topbar">
      {/* Logo */}
      <div className="topbar-logo">
        <span className="logo-accent">Loyalty</span>
        <span className="logo-main">Punch</span>
        <span className="logo-dot">●</span>
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Dark / Light mode toggle */}
        <button
          className="icon-btn"
          title={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={actions.toggleTheme}
          aria-label="Toggle theme"
        >
          {state.darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
