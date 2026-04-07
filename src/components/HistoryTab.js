import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import Card, { SectionHeader } from './Card';
import Badge from './Badge';
import { EVENT_TYPES } from '../utils/constants';
import { timeAgo, formatDate } from '../utils/helpers';
import './HistoryTab.css';

// Map event types to icon, badge variant, and display label
const EVENT_META = {
  [EVENT_TYPES.SCAN]:   { icon: '🛍️', variant: 'accent',  label: 'Purchase' },
  [EVENT_TYPES.REWARD]: { icon: '🏆', variant: 'gold',    label: 'Reward'   },
  [EVENT_TYPES.RESET]:  { icon: '↺',  variant: 'neutral', label: 'Reset'    },
  [EVENT_TYPES.JOIN]:   { icon: '✨', variant: 'success', label: 'Joined'   },
};

/**
 * HistoryTab — Full chronological activity log
 * Features:
 *   - Filter by event type
 *   - Summary stats at the top
 *   - Grouped by day
 */
export default function HistoryTab() {
  const { state } = useApp();
  const [filter, setFilter] = useState('all'); // 'all' | 'scan' | 'reward' | 'reset'

  const { history, customers } = state;

  // Build a customer ID → name lookup map
  const custMap = useMemo(
    () => Object.fromEntries(customers.map((c) => [c.id, c.name])),
    [customers]
  );

  // ── Summary counts ──
  const counts = useMemo(() => ({
    scan:   history.filter((h) => h.type === EVENT_TYPES.SCAN).length,
    reward: history.filter((h) => h.type === EVENT_TYPES.REWARD).length,
    reset:  history.filter((h) => h.type === EVENT_TYPES.RESET).length,
    join:   history.filter((h) => h.type === EVENT_TYPES.JOIN).length,
  }), [history]);

  // ── Filtered history ──
  const filteredHistory = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter((h) => h.type === filter);
  }, [history, filter]);

  // ── Group by calendar day ──
  const grouped = useMemo(() => {
    const groups = {};
    filteredHistory.forEach((h) => {
      const day = new Date(h.ts).toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      });
      if (!groups[day]) groups[day] = [];
      groups[day].push(h);
    });
    return groups;
  }, [filteredHistory]);

  const groupKeys = Object.keys(grouped);

  return (
    <div className="page">

      {/* ── Page header ── */}
      <div className="page-header">
        <h1>Activity History</h1>
        <p>{history.length} total events logged</p>
      </div>

      {/* ── Summary stats row ── */}
      <div className="history-stats">
        <HistoryStat icon="🛍️" label="Purchases" value={counts.scan}   color="accent" />
        <HistoryStat icon="🏆" label="Rewards"   value={counts.reward} color="gold"   />
        <HistoryStat icon="↺"  label="Resets"    value={counts.reset}  color="neutral"/>
        <HistoryStat icon="✨" label="Joined"    value={counts.join}   color="success"/>
      </div>

      {/* ── Filter pills ── */}
      <div className="history-filters">
        {['all', 'scan', 'reward', 'reset'].map((f) => (
          <button
            key={f}
            className={`history-filter-pill ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all'    && 'All'}
            {f === 'scan'   && '🛍️ Purchases'}
            {f === 'reward' && '🏆 Rewards'}
            {f === 'reset'  && '↺ Resets'}
          </button>
        ))}
      </div>

      {/* ── History list ── */}
      {history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <div className="empty-title">No activity yet</div>
          <p className="empty-sub">Start scanning customers to see history here.</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <div className="empty-title">No {filter} events yet</div>
          <p className="empty-sub">Change the filter above to see other event types.</p>
        </div>
      ) : (
        groupKeys.map((day) => (
          <div key={day} className="history-day-group">
            {/* Day label */}
            <div className="history-day-label">{day}</div>

            <Card style={{ padding: '4px 18px' }}>
              {grouped[day].map((event) => {
                const meta = EVENT_META[event.type] || EVENT_META[EVENT_TYPES.SCAN];
                return (
                  <div key={event.id} className="history-event">
                    {/* Event type dot */}
                    <div className={`history-event-dot dot-${event.type}`} />

                    {/* Icon */}
                    <span className="history-event-icon">{meta.icon}</span>

                    {/* Note + timestamp */}
                    <div className="history-event-body">
                      <div className="history-event-note">{event.note}</div>
                      <div className="history-event-time">
                        {formatDate(event.ts)}
                      </div>
                    </div>

                    {/* Badge */}
                    <Badge variant={meta.variant} style={{ flexShrink: 0 }}>
                      {meta.label}
                    </Badge>
                  </div>
                );
              })}
            </Card>
          </div>
        ))
      )}

    </div>
  );
}

/* ── HistoryStat mini card ── */
function HistoryStat({ icon, label, value, color }) {
  return (
    <div className={`history-stat history-stat-${color}`}>
      <span className="history-stat-icon">{icon}</span>
      <div className="history-stat-value">{value}</div>
      <div className="history-stat-label">{label}</div>
    </div>
  );
}
