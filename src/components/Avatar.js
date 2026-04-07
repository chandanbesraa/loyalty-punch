import React from 'react';
import { getInitials } from '../utils/helpers';
import './Avatar.css';

/**
 * Avatar — Circular initials avatar for a customer
 * Props:
 *   name — customer full name
 *   size — 'sm' | 'md' | 'lg'
 */
export default function Avatar({ name, size = 'md' }) {
  return (
    <div className={`avatar avatar-${size}`} aria-label={name}>
      {getInitials(name)}
    </div>
  );
}
