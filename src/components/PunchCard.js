import React from 'react';
import { REWARD_THRESHOLD } from '../utils/constants';
import './PunchCard.css';

/**
 * PunchCard — Displays filled/empty punch circles to show purchase progress
 * Props:
 *   count — current purchase count
 *   total — reward threshold (defaults to REWARD_THRESHOLD)
 */
export default function PunchCard({ count, total = REWARD_THRESHOLD }) {
  const isReward = count >= total;

  return (
    <div className="punch-card" role="progressbar" aria-valuenow={count} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < count;
        return (
          <div
            key={i}
            className={`punch ${filled ? (isReward ? 'punch-reward' : 'punch-filled') : 'punch-empty'}`}
            title={filled ? `Purchase ${i + 1}` : 'Not yet'}
          >
            {filled ? (isReward ? '⭐' : '✓') : ''}
          </div>
        );
      })}
    </div>
  );
}

/**
 * ProgressBar — Slim horizontal progress bar
 * Props:
 *   count — current count
 *   total — max value
 */
export function ProgressBar({ count, total = REWARD_THRESHOLD }) {
  const pct = Math.min((count / total) * 100, 100);
  const isReward = count >= total;
  return (
    <div className="progress-bar-track">
      <div
        className={`progress-bar-fill ${isReward ? 'progress-bar-reward' : ''}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
