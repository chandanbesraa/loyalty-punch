import React, { useState } from 'react';
import BottomSheet from './BottomSheet';
import Button from './Button';
import { useApp } from '../context/AppContext';
import './AddCustomerSheet.css';

/**
 * AddCustomerSheet — Form for adding a new customer
 * Props:
 *   isOpen  — boolean visibility
 *   onClose — close callback
 */
export default function AddCustomerSheet({ isOpen, onClose }) {
  const { actions } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter the customer\'s name.');
      return;
    }
    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    // Dispatch to global state
    actions.addCustomer(trimmedName, phone.trim());

    // Reset form and close
    setName('');
    setPhone('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setName('');
    setPhone('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Add New Customer">

      <p className="add-sheet-sub">
        A unique QR code is automatically generated for each customer.
      </p>

      {/* Name field */}
      <div className="form-group">
        <label className="form-label" htmlFor="customer-name">
          FULL NAME <span className="form-required">*</span>
        </label>
        <input
          id="customer-name"
          className={`form-input ${error ? 'form-input-error' : ''}`}
          type="text"
          placeholder="e.g. Priya Sharma"
          value={name}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoFocus
          autoComplete="off"
        />
        {error && <p className="form-error">{error}</p>}
      </div>

      {/* Phone field (optional) */}
      <div className="form-group">
        <label className="form-label" htmlFor="customer-phone">
          PHONE NUMBER <span className="form-optional">(optional)</span>
        </label>
        <input
          id="customer-phone"
          className="form-input"
          type="tel"
          placeholder="e.g. 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoComplete="off"
        />
      </div>

      {/* Buttons */}
      <div className="add-sheet-actions">
        <Button variant="ghost" onClick={handleClose} style={{ flex: 1 }}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={!name.trim()}
          style={{ flex: 2 }}
        >
          ✦ Create Customer
        </Button>
      </div>

    </BottomSheet>
  );
}
