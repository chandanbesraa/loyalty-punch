import React, { useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import './Confetti.css';

/**
 * Confetti — Full-screen celebration animation
 * Reads confetti state from AppContext and auto-dismisses after 2.5s
 */
export default function Confetti() {
  const { state, actions } = useApp();

  // Auto-dismiss after animation completes
  useEffect(() => {
    if (!state.confetti) return;
    const timer = setTimeout(actions.dismissConfetti, 2600);
    return () => clearTimeout(timer);
  }, [state.confetti, actions]);

  // Pre-generate random piece data (memoized per confetti burst)
  const pieces = useMemo(() => {
    if (!state.confetti) return [];
    const colors = ['#e94560', '#f5a623', '#06d6a0', '#4cc9f0', '#9b5de5', '#ffd166', '#ff6b6b'];
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left:     Math.random() * 100,
      color:    colors[i % colors.length],
      delay:    Math.random() * 0.9,
      duration: 1.4 + Math.random() * 0.8,
      size:     6 + Math.round(Math.random() * 6),
      shape:    Math.random() > 0.5 ? 'circle' : 'square',
    }));
  }, [state.confetti]); // eslint-disable-line

  if (!state.confetti) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          className={`confetti-piece confetti-${p.shape}`}
          style={{
            left:              `${p.left}%`,
            background:        p.color,
            width:             p.size,
            height:            p.size,
            animationDelay:    `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
