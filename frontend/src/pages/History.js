import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../utils/api';
import Loader from '../components/Loader';

export default function History() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [skill, setSkill] = useState('');
  const LIMIT = 10;

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/interview/history?page=${page}&limit=${LIMIT}${skill ? `&skill=${skill}` : ''}`);
      setInterviews(data.interviews || []);
      setTotal(data.total || 0);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, skill]);

  const scoreColor = (s) => s >= 7 ? 'var(--accent-green)' : s >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)';
  const totalPages = Math.ceil(total / LIMIT);

  return (
    <Layout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Interview History</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{total} completed interview{total !== 1 ? 's' : ''}</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="input" placeholder="Filter by skill..." value={skill} onChange={e => { setSkill(e.target.value); setPage(1); }} style={{ width: 180 }} />
            <button onClick={() => navigate('/interview')} className="btn btn-glow" style={{ padding: '10px 20px' }}>+ New Interview</button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Loader size="lg" /></div>
        ) : interviews.length === 0 ? (
          <div className="glass-card" style={{ padding: 60, textAlign: 'center' }}>
            <span style={{ fontSize: 48, display: 'block', marginBottom: 16, opacity: 0.3 }}>◎</span>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 16 }}>No interviews found</p>
            <button onClick={() => navigate('/interview')} className="btn btn-primary">Start Your First Interview →</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {interviews.map(iv => (
                <div key={iv._id}
                  onClick={() => navigate(`/result/${iv._id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px',
                    background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 14,
                    cursor: 'pointer', transition: 'var(--transition)', backdropFilter: 'blur(20px)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-glow)'; e.currentTarget.style.background = 'var(--bg-glass-hover)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-glass)'; e.currentTarget.style.transform = 'translateX(0)'; }}
                >
                  {/* Score ring */}
                  <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                    <svg width="48" height="48" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                      <circle cx="24" cy="24" r="20" fill="none"
                        stroke={scoreColor(iv.avgScore)} strokeWidth="3"
                        strokeDasharray={`${2 * Math.PI * 20}`}
                        strokeDashoffset={`${2 * Math.PI * 20 * (1 - iv.avgScore / 10)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: scoreColor(iv.avgScore), fontFamily: 'var(--font-display)' }}>{iv.avgScore?.toFixed(1)}</span>
                    </div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <p style={{ fontSize: 15, fontWeight: 600 }}>{iv.skill}</p>
                      <span className={`badge ${iv.difficulty === 'easy' ? 'badge-green' : iv.difficulty === 'hard' ? 'badge-red' : 'badge-amber'}`}>{iv.difficulty}</span>
                      <span className="badge badge-blue">{iv.type}</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {iv.questions?.length} questions · {Math.floor((iv.totalTime || 0) / 60)}m {(iv.totalTime || 0) % 60}s · {new Date(iv.date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Total</p>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 800, color: scoreColor(iv.avgScore) }}>
                      {iv.totalScore}/{(iv.questions?.length || 0) * 10}
                    </p>
                  </div>

                  <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>›</span>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost" style={{ padding: '8px 16px' }}>← Prev</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)} style={{
                      width: 32, height: 32, borderRadius: 8, border: '1px solid',
                      borderColor: p === page ? 'var(--accent-violet)' : 'var(--border)',
                      background: p === page ? 'rgba(124,58,237,0.15)' : 'transparent',
                      color: p === page ? 'var(--accent-purple)' : 'var(--text-muted)',
                      fontSize: 13, fontWeight: p === page ? 700 : 400,
                      cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                    }}>{p}</button>
                  ))}
                </div>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost" style={{ padding: '8px 16px' }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
