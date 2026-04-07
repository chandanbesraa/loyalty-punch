import React from 'react';
import './Button.css';


/**
 * Button — Styled button with variants
 * Props:
 *   variant  — 'primary' | 'secondary' | 'gold' | 'success' | 'danger' | 'ghost'
 *   size     — 'sm' | 'md' | 'lg'
 *   full     — boolean, makes it full-width
 *   disabled — boolean
 *   onClick  — handler
 *   children — button label/content
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  onClick,
  children,
  style,
  type = 'button',
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${full ? 'btn-full' : ''}`}
      disabled={disabled}
      onClick={onClick}
      style={style}
    >
      {children}
    </button>
  );
}
