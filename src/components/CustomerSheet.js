import React, { useState } from 'react';
import BottomSheet from './BottomSheet';
import Avatar from './Avatar';
import Badge from './Badge';
import Button from './Button';
import QRCodeDisplay from './QRCodeDisplay';
import PunchCard, { ProgressBar } from './PunchCard';
import { useApp } from '../context/AppContext';
import { REWARD_THRESHOLD } from '../utils/constants';
import { timeAgo, formatDate } from '../utils/helpers';
import './CustomerSheet.css';

/**
 * CustomerSheet — Detailed bottom sheet for a single customer
 * Shows: avatar, name, QR code, punch progress, actions, scan history
 *
 * Props:
 *   customer — customer object (or null to close)
 *   onClose  — callback to close the sheet
 */
export default function CustomerSheet({ customer, onClose }) {
  const { state, actions } = useApp();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  if (!customer) return null;

  const isReward = customer.purchases >= REWARD_THRESHOLD;

  // Get this customer's scan history (most recent first)
  const custHistory = state.history
    .filter((h) => h.customerId === customer.id)
    .slice(0, 15);

  const handleReward = () => {
    actions.giveReward(customer.id);
    onClose();
  };

  const handleReset = () => {
    actions.resetCustomer(customer.id);
    onClose();
  };

  const handleDelete = () => {
    actions.deleteCustomer(customer.id);
    onClose();
  };

  return (
    <BottomSheet isOpen={!!customer} onClose={onClose}>

      {/* ── Header ── */}
      <div className="csheet-header">
        <Avatar name={customer.name} size="lg" />
        <div className="csheet-info">
          <div className="csheet-name">{customer.name}</div>
          {customer.phone && (
            <div className="csheet-meta">📞 {customer.phone}</div>
          )}
          <div className="csheet-meta">
            Member since {new Date(customer.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </div>
        </div>
        {isReward && <Badge variant="gold">🏆 Reward!</Badge>}
      </div>

      {/* ── QR Code ── */}
      <div className="csheet-section">
        <div className="csheet-section-label">Customer QR Code</div>
        <QRCodeDisplay value={customer.id} size={170} />
        <p className="csheet-id-text">{customer.id}</p>
      </div>

      {/* ── Purchase Progress ── */}
      <div className="csheet-section csheet-progress-wrap">
        <div className="csheet-progress-header">
          <span className="csheet-section-label">Purchases</span>
          <span className={`csheet-count ${isReward ? 'csheet-count-gold' : ''}`}>
            {customer.purchases} / {REWARD_THRESHOLD}
          </span>
        </div>
        <PunchCard count={customer.purchases} />
      </div>

      {/* ── Stats row ── */}
      <div className="csheet-stats">
        <div className="csheet-stat">
          <div className="csheet-stat-value">{customer.totalPurchases || customer.purchases}</div>
          <div className="csheet-stat-label">Total Visits</div>
        </div>
        <div className="csheet-stat">
          <div className="csheet-stat-value">
            {customer.lastScan ? timeAgo(customer.lastScan) : 'Never'}
          </div>
          <div className="csheet-stat-label">Last Visit</div>
        </div>
      </div>

      {/* ── Action Buttons ── */}
      <div className="csheet-actions">
        {isReward ? (
          <Button variant="gold" full onClick={handleReward}>
            🎁 Give Reward &amp; Reset
          </Button>
        ) : (
          <Button variant="secondary" full onClick={handleReset}>
            ↺ Reset Counter
          </Button>
        )}
      </div>

      {/* ── Per-customer History ── */}
      {custHistory.length > 0 && (
        <div className="csheet-section">
          <div className="csheet-section-label">Recent Activity</div>
          <div className="csheet-history">
            {custHistory.map((h) => (
              <div key={h.id} className="csheet-history-item">
                <div className={`csheet-history-dot dot-${h.type}`} />
                <span className="csheet-history-note">{h.note}</span>
                <span className="csheet-history-time">{timeAgo(h.ts)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Danger zone ── */}
      <div className="csheet-danger-zone">
        {!showConfirmDelete ? (
          <button
            className="csheet-delete-btn"
            onClick={() => setShowConfirmDelete(true)}
          >
            🗑 Delete Customer
          </button>
        ) : (
          <div className="csheet-confirm-delete">
            <p>Delete <strong>{customer.name}</strong> and all their data? This cannot be undone.</p>
            <div className="csheet-confirm-btns">
              <Button variant="ghost" size="sm" onClick={() => setShowConfirmDelete(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleDelete}>
                Yes, Delete
              </Button>
            </div>
          </div>
        )}
      </div>

    </BottomSheet>
  );
}
