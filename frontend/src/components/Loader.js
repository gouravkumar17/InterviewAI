import React from 'react';

export default function Loader({ fullscreen, size = 'md', text }) {
  const sizes = { sm: 20, md: 32, lg: 48 };
  const s = sizes[size] || 32;

  const spinner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{
        width: s, height: s,
        border: `2px solid rgba(255,255,255,0.08)`,
        borderTop: `2px solid var(--accent-blue)`,
        borderRight: `2px solid var(--accent-purple)`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      {text && <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'var(--font-body)' }}>{text}</p>}
    </div>
  );

  if (fullscreen) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: 'var(--bg-primary)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 24, zIndex: 9999,
      }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: 64, height: 64,
            border: '2px solid rgba(255,255,255,0.05)',
            borderTop: '2px solid var(--accent-blue)',
            borderRight: '2px solid var(--accent-purple)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <div style={{
            position: 'absolute', inset: 8,
            border: '2px solid rgba(255,255,255,0.05)',
            borderBottom: '2px solid var(--accent-cyan)',
            borderRadius: '50%',
            animation: 'spin 1.2s linear infinite reverse',
          }} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: 20, marginBottom: 4 }}>
            InterviewAI
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading your workspace...</p>
        </div>
      </div>
    );
  }

  return spinner;
}
