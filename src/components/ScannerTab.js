import React, { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import Card, { SectionHeader } from './Card';
import QRScanner from './QRScanner';
import PunchCard from './PunchCard';
import Button from './Button';
import { REWARD_THRESHOLD } from '../utils/constants';
import './ScannerTab.css';

/**
 * ScannerTab — The main "scan at the counter" page
 *
 * Flow:
 *   1. Shopkeeper taps "Start Camera"
 *   2. Points camera at customer's QR code
 *   3. Purchase is recorded; result card shows progress
 *   4. On 10th purchase → reward celebration shown
 *   5. Fallback: manual ID entry field
 */
export default function ScannerTab() {
  const { state, actions } = useApp();

  // lastResult holds the feedback shown after a scan
  // shape: { type: 'success'|'reward'|'error', name, purchases } | null
  const [lastResult, setLastResult] = useState(null);

  // Manual entry input value
  const [manualId, setManualId] = useState('');
  const [manualError, setManualError] = useState('');

  // Called by QRScanner whenever a QR code is decoded
  const handleScan = useCallback((decodedId) => {
    const customer = state.customers.find((c) => c.id === decodedId);

    if (!customer) {
      setLastResult({ type: 'error', id: decodedId });
      return;
    }

    // Record the scan in global state (also plays beep sound)
    actions.recordScan(customer.id);

    const newPurchases = customer.purchases + 1;
    const isReward = newPurchases >= REWARD_THRESHOLD;

    setLastResult({
      type:      isReward ? 'reward' : 'success',
      name:      customer.name,
      purchases: newPurchases,
      isReward,
    });
  }, [state.customers, actions]);

  // Manual entry handler
  const handleManualEntry = () => {
    const id = manualId.trim();
    if (!id) { setManualError('Please enter a customer ID.'); return; }

    handleScan(id);
    setManualId('');
    setManualError('');
  };

  return (
    <div className="page">

      {/* Page header */}
      <div className="page-header">
        <h1>Scan QR Code</h1>
        <p>Point the camera at a customer's QR code to record a purchase</p>
      </div>

      {/* ── Scan Result Feedback ── */}
      {lastResult && (
        <div className={`scan-result scan-result-${lastResult.type}`}>
          {lastResult.type === 'reward' && (
            <div className="scan-result-reward">
              <span className="scan-trophy">🏆</span>
              <div className="scan-result-title" style={{ color: 'var(--gold)' }}>
                Reward Unlocked!
              </div>
              <div className="scan-result-name">{lastResult.name}</div>
              <p className="scan-result-sub">
                Completed {REWARD_THRESHOLD} purchases — give them their reward!
              </p>
              <PunchCard count={lastResult.purchases} />
            </div>
          )}

          {lastResult.type === 'success' && (
            <div className="scan-result-success">
              <span className="scan-check">✅</span>
              <div className="scan-result-title" style={{ color: 'var(--success)' }}>
                Purchase Recorded!
              </div>
              <div className="scan-result-name">{lastResult.name}</div>
              <div className="scan-result-count">
                {lastResult.purchases} / {REWARD_THRESHOLD} purchases
              </div>
              <PunchCard count={lastResult.purchases} />
            </div>
          )}

          {lastResult.type === 'error' && (
            <div className="scan-result-error">
              <span className="scan-error-icon">❌</span>
              <div className="scan-result-title" style={{ color: 'var(--accent)' }}>
                Customer Not Found
              </div>
              <p className="scan-result-sub">
                No customer with this QR code exists. Add them from the Customers tab.
              </p>
            </div>
          )}

          {/* Dismiss result */}
          <button
            className="scan-dismiss"
            onClick={() => setLastResult(null)}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Camera Scanner Card ── */}
      <Card>
        <SectionHeader
          title="Camera Scanner"
          subtitle="Allow camera access when prompted"
        />
        <QRScanner onScan={handleScan} />
      </Card>

      {/* ── Manual Entry Fallback ── */}
      <Card>
        <SectionHeader
          title="Manual Entry"
          subtitle="Paste a customer ID if camera is unavailable"
        />
        <div className="manual-entry-row">
          <input
            className={`manual-input ${manualError ? 'manual-input-error' : ''}`}
            type="text"
            placeholder="Paste customer ID here..."
            value={manualId}
            onChange={(e) => { setManualId(e.target.value); setManualError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleManualEntry()}
            autoComplete="off"
          />
          <Button variant="primary" onClick={handleManualEntry}>
            Add
          </Button>
        </div>
        {manualError && <p className="manual-error">{manualError}</p>}
      </Card>

      {/* ── How It Works ── */}
      <Card>
        <SectionHeader title="How to use" />
        <ol className="how-to-list">
          <li>Tap <strong>Start Camera</strong> and allow camera access</li>
          <li>Point the camera at the customer's QR code</li>
          <li>A purchase is instantly recorded</li>
          <li>After <strong>{REWARD_THRESHOLD} purchases</strong>, a reward is unlocked 🎉</li>
        </ol>
      </Card>

    </div>
  );
}
