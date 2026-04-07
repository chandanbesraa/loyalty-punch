import React, { useEffect } from 'react';
import './BottomSheet.css';

/**
 * BottomSheet — Slide-up modal overlay
 * Props:
 *   isOpen   — boolean, whether the sheet is visible
 *   onClose  — called when backdrop or handle area is tapped
 *   children — sheet content
 *   title    — optional header title string
 */
export default function BottomSheet({ isOpen, onClose, children, title }) {
  // Lock body scroll when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        {/* Drag handle */}
        <div className="sheet-handle" onClick={onClose} role="button" aria-label="Close" />

        {/* Optional title */}
        {title && <div className="sheet-title">{title}</div>}

        {/* Sheet content */}
        <div className="sheet-body">
          {children}
        </div>
      </div>
    </div>
  );
}
