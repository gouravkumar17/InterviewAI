import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const load = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Loader size="lg" /></div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800 }}>Admin Panel</h1>
            <span className="badge badge-amber">Admin</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Platform overview and management</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Total Users', value: stats?.stats?.totalUsers || 0, icon: '◉', color: 'var(--accent-blue)' },
            { label: 'Total Interviews', value: stats?.stats?.totalInterviews || 0, icon: '▷', color: 'var(--accent-purple)' },
            { label: 'Recent Users', value: stats?.recentUsers?.length || 0, icon: '◆', color: 'var(--accent-green)' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>{s.label}</p>
                <span style={{ fontSize: 18, opacity: 0.6 }}>{s.icon}</span>
              </div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-secondary)', padding: 4, borderRadius: 12, border: '1px solid var(--border)' }}>
          {['overview', 'users'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '9px', borderRadius: 9, border: 'none',
              background: tab === t ? 'var(--bg-glass)' : 'transparent',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: 13, fontWeight: tab === t ? 600 : 400,
              cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
              textTransform: 'capitalize',
            }}>{t}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Recent interviews */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 16 }}>Recent Interviews</h3>
              {stats?.recentInterviews?.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No interviews yet</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {stats?.recentInterviews?.map((iv, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>▷</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, fontWeight: 600 }}>{iv.userId?.name || 'Unknown'}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{iv.skill} · {iv.difficulty} · {new Date(iv.date).toLocaleDateString()}</p>
                      </div>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: iv.avgScore >= 7 ? 'var(--accent-green)' : iv.avgScore >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)' }}>{iv.avgScore?.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 16 }}>All Users ({users.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {users.map(u => (
                <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <p style={{ fontSize: 14, fontWeight: 600 }}>{u.name}</p>
                      {u.role === 'admin' && <span className="badge badge-amber">admin</span>}
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email} · Joined {new Date(u.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div style={{ textAlign: 'right', marginRight: 12 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.totalInterviews || 0} interviews</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-blue)' }}>{u.avgScore?.toFixed(1) || '0.0'}/10</p>
                  </div>
                  {u.role !== 'admin' && (
                    <button onClick={() => deleteUser(u._id)} style={{ background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.2)', color: 'var(--accent-red)', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-body)', transition: 'var(--transition)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(252,129,129,0.2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(252,129,129,0.1)'}>
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
