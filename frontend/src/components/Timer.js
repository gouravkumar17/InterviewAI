import React, { useState, useEffect, useRef } from 'react';

export default function Timer({ duration, onTimeout, paused }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const intervalRef = useRef(null);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (paused) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(intervalRef.current); onTimeout && onTimeout(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [paused, onTimeout]);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const pct = (timeLeft / duration) * 100;
  const isWarning = pct < 30;
  const isDanger = pct < 10;

  const color = isDanger ? 'var(--accent-red)' : isWarning ? 'var(--accent-amber)' : 'var(--accent-blue)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ position: 'relative', width: 52, height: 52 }}>
        <svg width="52" height="52" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="26" cy="26" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <circle cx="26" cy="26" r="22" fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${2 * Math.PI * 22}`}
            strokeDashoffset={`${2 * Math.PI * 22 * (1 - pct / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color, fontFamily: 'var(--font-display)',
          animation: isDanger ? 'pulse-glow 1s infinite' : 'none',
        }}>
          {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
        </div>
      </div>
      <div>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Time Left</p>
        <p style={{ fontSize: 13, fontWeight: 600, color, fontFamily: 'var(--font-display)' }}>
          {isDanger ? '⚠ Hurry!' : isWarning ? 'Running low' : 'On track'}
        </p>
      </div>
    </div>
  );
}
