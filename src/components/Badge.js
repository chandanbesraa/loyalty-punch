import React from 'react';
import './Badge.css';

/**
 * Badge — Small colored label pill
 * Props:
 *   variant — 'accent' | 'gold' | 'success' | 'info' | 'neutral'
 *   children — text/content
 */
export default function Badge({ variant = 'accent', children, style }) {
  return (
    <span className={`badge badge-${variant}`} style={style}>
      {children}
    </span>
  );
}
