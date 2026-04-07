// ============================================================
// HELPERS — Utility functions used across the app
// ============================================================

/**
 * Generate a unique customer ID
 * Uses timestamp + random string for near-zero collision chance
 */
export function genId() {
  return 'cust_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/**
 * Generate a unique history event ID
 */
export function genEventId() {
  return 'evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
}

/**
 * Get initials from a full name (max 2 letters)
 * e.g. "Priya Sharma" → "PS"
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2);
}

/**
 * Human-readable relative time
 * e.g. 1692800000000 → "3h ago"
 */
export function timeAgo(timestamp) {
  if (!timestamp) return 'never';
  const sec = Math.floor((Date.now() - timestamp) / 1000);
  if (sec < 60)    return 'just now';
  if (sec < 3600)  return Math.floor(sec / 60) + 'm ago';
  if (sec < 86400) return Math.floor(sec / 3600) + 'h ago';
  return Math.floor(sec / 86400) + 'd ago';
}

/**
 * Load data from localStorage safely
 * Returns fallback if key doesn't exist or JSON is invalid
 */
export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Save data to localStorage safely
 */
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

/**
 * Play a short beep tone using the Web Audio API
 * @param {number} frequency - Hz (660 = normal, 880 = reward)
 * @param {string} type - 'success' | 'reward' | 'error'
 */
export function playBeep(type = 'success') {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'reward') {
      // Two-tone chime for reward
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.value = 0.25;
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'error') {
      osc.frequency.value = 300;
      gain.gain.value = 0.2;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else {
      // Normal scan beep
      osc.frequency.value = 660;
      gain.gain.value = 0.2;
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    }
  } catch (_) {
    // Audio not available — silently skip
  }
}

/**
 * Format a date timestamp to locale string
 */
export function formatDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
