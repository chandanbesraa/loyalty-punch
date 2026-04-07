import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import Card, { SectionHeader } from './Card';
import Avatar from './Avatar';
import Badge from './Badge';
import Button from './Button';
import CustomerSheet from './CustomerSheet';
import AddCustomerSheet from './AddCustomerSheet';
import { ProgressBar } from './PunchCard';
import { REWARD_THRESHOLD } from '../utils/constants';
import { timeAgo } from '../utils/helpers';
import './CustomersTab.css';

/**
 * CustomersTab — Admin panel for managing all customers
 * Features:
 *   - Search by name or phone
 *   - Filter: All / Reward Ready
 *   - Sort: by name / by purchases / by recent
 *   - Add customer button
 *   - Tap customer → detail sheet
 */
export default function CustomersTab() {
  const { state } = useApp();

  const [search, setSearch]               = useState('');
  const [filter, setFilter]               = useState('all');   // 'all' | 'reward'
  const [sort, setSort]                   = useState('recent'); // 'recent' | 'purchases' | 'name'
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showAddSheet, setShowAddSheet]   = useState(false);

  const { customers } = state;

  // ── Derived: filtered + sorted list ──
  const displayList = useMemo(() => {
    let list = [...customers];

    // 1. Search filter
    const q = search.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.phone && c.phone.includes(q))
      );
    }

    // 2. Reward filter
    if (filter === 'reward') {
      list = list.filter((c) => c.purchases >= REWARD_THRESHOLD);
    }

    // 3. Sort
    if (sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'purchases') {
      list.sort((a, b) => b.purchases - a.purchases);
    } else {
      // recent — customers with a lastScan first, then by date
      list.sort((a, b) => (b.lastScan || 0) - (a.lastScan || 0));
    }

    return list;
  }, [customers, search, filter, sort]);

  const pendingRewardCount = customers.filter((c) => c.purchases >= REWARD_THRESHOLD).length;

  return (
    <div className="page">

      {/* ── Page Header ── */}
      <div className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>{customers.length} registered</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowAddSheet(true)}>
          + Add
        </Button>
      </div>

      {/* ── Search bar ── */}
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="search"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search customers"
        />
        {search && (
          <button
            className="search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* ── Filter + Sort row ── */}
      <div className="filter-sort-row">
        {/* Filter pills */}
        <div className="filter-pills">
          <button
            className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({customers.length})
          </button>
          <button
            className={`filter-pill ${filter === 'reward' ? 'active' : ''}`}
            onClick={() => setFilter('reward')}
          >
            🏆 Rewards ({pendingRewardCount})
          </button>
        </div>

        {/* Sort dropdown */}
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort customers"
        >
          <option value="recent">Recent</option>
          <option value="purchases">Purchases</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {/* ── Customer List ── */}
      {displayList.length === 0 ? (
        <EmptyState
          search={search}
          filter={filter}
          onAdd={() => setShowAddSheet(true)}
        />
      ) : (
        <Card>
          {displayList.map((customer) => (
            <CustomerRow
              key={customer.id}
              customer={customer}
              onClick={() => setSelectedCustomer(customer)}
            />
          ))}
        </Card>
      )}

      {/* ── Modals ── */}
      <CustomerSheet
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />

      <AddCustomerSheet
        isOpen={showAddSheet}
        onClose={() => setShowAddSheet(false)}
      />

    </div>
  );
}

/* ── CustomerRow sub-component ── */
function CustomerRow({ customer, onClick }) {
  const isReward = customer.purchases >= REWARD_THRESHOLD;

  return (
    <div
      className="cust-row"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label={`View ${customer.name}`}
    >
      {/* Left: avatar */}
      <Avatar name={customer.name} size="md" />

      {/* Middle: info */}
      <div className="cust-row-info">
        <div className="cust-row-name">{customer.name}</div>
        <div className="cust-row-meta">
          {customer.phone
            ? <span>📞 {customer.phone}</span>
            : <span>No phone</span>
          }
          {customer.lastScan && (
            <span className="cust-row-dot">·</span>
          )}
          {customer.lastScan && (
            <span>{timeAgo(customer.lastScan)}</span>
          )}
        </div>
        <ProgressBar count={customer.purchases} />
      </div>

      {/* Right: badge + arrow */}
      <div className="cust-row-right">
        {isReward
          ? <Badge variant="gold">🏆 Reward!</Badge>
          : <Badge variant="accent">{customer.purchases}/{REWARD_THRESHOLD}</Badge>
        }
        <span className="cust-row-arrow">›</span>
      </div>
    </div>
  );
}

/* ── Empty state sub-component ── */
function EmptyState({ search, filter, onAdd }) {
  if (search) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🔍</span>
        <div className="empty-title">No results for "{search}"</div>
        <p className="empty-sub">Try searching by a different name or phone number.</p>
      </div>
    );
  }
  if (filter === 'reward') {
    return (
      <div className="empty-state">
        <span className="empty-icon">🏆</span>
        <div className="empty-title">No pending rewards</div>
        <p className="empty-sub">All customers are below the reward threshold. Keep scanning!</p>
      </div>
    );
  }
  return (
    <div className="empty-state">
      <span className="empty-icon">👥</span>
      <div className="empty-title">No customers yet</div>
      <p className="empty-sub">Add your first customer to start tracking their purchases.</p>
      <Button variant="primary" onClick={onAdd} style={{ marginTop: 16 }}>
        + Add First Customer
      </Button>
    </div>
  );
}
