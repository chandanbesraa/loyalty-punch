import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card, { SectionHeader } from './Card';
import Avatar from './Avatar';
import Badge from './Badge';
import CustomerSheet from './CustomerSheet';
import { ProgressBar } from './PunchCard';
import { REWARD_THRESHOLD, EVENT_TYPES } from '../utils/constants';
import { timeAgo } from '../utils/helpers';
import './HomeTab.css';

/**
 * HomeTab — Main dashboard with stats, pending rewards, and recent activity
 */
export default function HomeTab() {
  const { state } = useApp();
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const { customers, history } = state;

  // ── Compute dashboard stats ──
  const totalCustomers   = customers.length;
  const totalScans       = history.filter((h) => h.type === EVENT_TYPES.SCAN).length;
  const totalRewards     = history.filter((h) => h.type === EVENT_TYPES.REWARD).length;
  const pendingRewards   = customers.filter((c) => c.purchases >= REWARD_THRESHOLD).length;

  // Recently active customers (sorted by last scan, top 5)
  const recentCustomers = [...customers]
    .filter((c) => c.lastScan)
    .sort((a, b) => b.lastScan - a.lastScan)
    .slice(0, 5);

  // ── Render ──
  return (
    <div className="page">

      {/* Page Header */}
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, Admin 👋</p>
      </div>

      {/* ── Stats Grid ── */}
      <div className="stats-grid">
        <StatCard label="Customers" value={totalCustomers} color="accent" icon="👥" />
        <StatCard label="Total Scans" value={totalScans} color="info" icon="📲" />
        <StatCard label="Rewards Given" value={totalRewards} color="gold" icon="🏆" />
        <StatCard label="Pending Rewards" value={pendingRewards} color="success" icon="🎁" />
      </div>

      {/* ── Pending reward alert ── */}
      {pendingRewards > 0 && (
        <div className="reward-alert">
          <span className="reward-alert-icon">🎉</span>
          <div>
            <div className="reward-alert-title">
              {pendingRewards} customer{pendingRewards > 1 ? 's have' : ' has'} a reward waiting!
            </div>
            <div className="reward-alert-sub">
              Go to the Customers tab to distribute rewards.
            </div>
          </div>
        </div>
      )}

      {/* ── Reward milestone info ── */}
      <div className="milestone-info">
        <span className="milestone-icon">🎯</span>
        <span className="milestone-text">
          Customers earn a reward every <strong>{REWARD_THRESHOLD} purchases</strong>
        </span>
      </div>

      {/* ── Recently Active ── */}
      {recentCustomers.length > 0 && (
        <Card>
          <SectionHeader title="Recently Active" subtitle={`${recentCustomers.length} customers`} />
          {recentCustomers.map((c) => (
            <div
              key={c.id}
              className="customer-row"
              onClick={() => setSelectedCustomer(c)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedCustomer(c)}
            >
              <Avatar name={c.name} size="md" />
              <div className="customer-row-info">
                <div className="customer-row-name">{c.name}</div>
                <div className="customer-row-meta">{timeAgo(c.lastScan)}</div>
                <ProgressBar count={c.purchases} />
              </div>
              <div className="customer-row-right">
                {c.purchases >= REWARD_THRESHOLD
                  ? <Badge variant="gold">🏆</Badge>
                  : <Badge variant="accent">{c.purchases}/{REWARD_THRESHOLD}</Badge>
                }
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* ── Activity Log ── */}
      {history.length > 0 && (
        <Card>
          <SectionHeader title="Activity Log" subtitle="Last 10 events" />
          <div className="activity-list">
            {history.slice(0, 10).map((h) => (
              <div key={h.id} className="activity-item">
                <div className={`activity-dot dot-${h.type}`} />
                <span className="activity-note">{h.note}</span>
                <span className="activity-time">{timeAgo(h.ts)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Empty state */}
      {customers.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🛍️</span>
          <div className="empty-title">No customers yet</div>
          <p className="empty-sub">Add your first customer from the Customers tab to get started.</p>
        </div>
      )}

      {/* Customer detail sheet */}
      <CustomerSheet
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </div>
  );
}

/* ── StatCard sub-component ── */
function StatCard({ label, value, color, icon }) {
  return (
    <div className={`stat-card stat-card-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
