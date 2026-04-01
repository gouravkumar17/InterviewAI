import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { icon: '⬡', label: 'Dashboard', path: '/dashboard' },
  { icon: '▷', label: 'Start Interview', path: '/interview' },
  { icon: '◈', label: 'Chat Mode', path: '/interview/chat' },
  { icon: '◎', label: 'History', path: '/history' },
  { icon: '◆', label: 'Leaderboard', path: '/leaderboard' },
  { icon: '◉', label: 'Profile', path: '/profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <aside style={{
      width: collapsed ? 72 : 240,
      minHeight: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 12px',
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      position: 'sticky',
      top: 0,
      flexShrink: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 8px 24px', justifyContent: collapsed ? 'center' : 'space-between' }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, flexShrink: 0,
              boxShadow: '0 0 20px rgba(124,58,237,0.4)',
            }}>✦</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>
              InterviewAI
            </span>
          </div>
        )}
        {collapsed && (
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, boxShadow: '0 0 20px rgba(124,58,237,0.4)',
          }}>✦</div>
        )}
        {!collapsed && (
          <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16, padding: 4 }}>‹</button>
        )}
      </div>

      {collapsed && (
        <button onClick={() => setCollapsed(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16, padding: '0 0 16px', textAlign: 'center' }}>›</button>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            title={collapsed ? item.label : ''}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '12px' : '11px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: isActive(item.path)
                ? 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(99,179,237,0.1))'
                : 'transparent',
              color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: isActive(item.path) ? 600 : 400,
              transition: 'var(--transition)',
              position: 'relative',
              borderLeft: isActive(item.path) ? '2px solid var(--accent-violet)' : '2px solid transparent',
            }}
            onMouseEnter={e => { if (!isActive(item.path)) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={e => { if (!isActive(item.path)) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}

        {user?.role === 'admin' && (
          <button
            onClick={() => navigate('/admin')}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '12px' : '11px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: isActive('/admin') ? 'rgba(246,173,85,0.1)' : 'transparent',
              color: isActive('/admin') ? 'var(--accent-amber)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-body)', fontSize: 14,
              transition: 'var(--transition)',
              borderLeft: isActive('/admin') ? '2px solid var(--accent-amber)' : '2px solid transparent',
            }}
          >
            <span style={{ fontSize: 16 }}>⚙</span>
            {!collapsed && <span>Admin</span>}
          </button>
        )}
      </nav>

      {/* User */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 16 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px', borderRadius: 10,
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%', marginTop: 8,
            display: 'flex', alignItems: 'center', gap: 10,
            padding: collapsed ? '10px' : '10px 14px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderRadius: 10, border: 'none', cursor: 'pointer',
            background: 'transparent', color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)', fontSize: 13,
            transition: 'var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(252,129,129,0.08)'; e.currentTarget.style.color = 'var(--accent-red)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <span>⎋</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
