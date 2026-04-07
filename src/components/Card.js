import React from 'react';
import './Card.css';

/**
 * Card — Generic surface card component
 * Props:
 *   children  — card content
 *   className — extra CSS classes
 *   onClick   — makes card clickable
 *   style     — inline overrides
 *   variant   — 'default' | 'accent' | 'gold' | 'success'
 */
export default function Card({ children, className = '', onClick, style, variant = 'default' }) {
  return (
    <div
      className={`card card-${variant} ${onClick ? 'card-clickable' : ''} ${className}`}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
}

/**
 * SectionHeader — Title row with optional right-side action
 */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="section-header">
      <div>
        <div className="section-title">{title}</div>
        {subtitle && <div className="section-subtitle">{subtitle}</div>}
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  );
}
