import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from 'recharts';
import Layout from '../components/Layout';
import api from '../utils/api';
import Loader from '../components/Loader';

export default function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeQ, setActiveQ] = useState(0);

  useEffect(() => {
    api.get(`/interview/${id}`).then(({ data }) => {
      setInterview(data.interview);
    }).catch(() => navigate('/history')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Loader size="lg" text="Loading results..." /></div></Layout>;
  if (!interview) return null;

  const scoreColor = (s) => s >= 7 ? 'var(--accent-green)' : s >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)';
  const scoreLabel = (s) => s >= 8 ? 'Excellent' : s >= 6 ? 'Good' : s >= 4 ? 'Average' : 'Needs Work';

  const barData = interview.questions.map((q, i) => ({ name: `Q${i + 1}`, score: q.score || 0 }));

  const percentage = Math.round((interview.avgScore / 10) * 100);

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Hero result */}
        <div style={{
          marginBottom: 28, padding: '32px 36px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(99,179,237,0.06))',
          border: '1px solid rgba(124,58,237,0.2)', borderRadius: 20,
          display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap',
        }}>
          {/* Score ring */}
          <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
            <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle cx="60" cy="60" r="50" fill="none"
                stroke={scoreColor(interview.avgScore)} strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - percentage / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease', filter: `drop-shadow(0 0 8px ${scoreColor(interview.avgScore)})` }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: scoreColor(interview.avgScore), lineHeight: 1 }}>{interview.avgScore?.toFixed(1)}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/10</span>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <span className={`badge ${interview.avgScore >= 7 ? 'badge-green' : interview.avgScore >= 5 ? 'badge-amber' : 'badge-red'}`} style={{ marginBottom: 10, display: 'inline-flex' }}>{scoreLabel(interview.avgScore)}</span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Interview Complete</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>
              {interview.skill} · {interview.difficulty} · {interview.type} · {interview.questions.length} questions
            </p>
            <div style={{ display: 'flex', gap: 20 }}>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Score</p>
                <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{interview.totalScore}/{interview.questions.length * 10}</p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Time Taken</p>
                <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{Math.floor((interview.totalTime || 0) / 60)}m {(interview.totalTime || 0) % 60}s</p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Date</p>
                <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{new Date(interview.date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={() => navigate('/interview')} className="btn btn-glow" style={{ padding: '12px 20px' }}>Retry Interview</button>
            <button onClick={() => navigate('/dashboard')} className="btn btn-ghost" style={{ padding: '12px 20px' }}>Dashboard</button>
          </div>
        </div>

        {/* Score bar chart */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>Score per Question</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Performance breakdown</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)' }}
                cursor={{ fill: 'rgba(255,255,255,0.02)' }}
              />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.score >= 7 ? 'var(--accent-green)' : entry.score >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Question-by-question review */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>Detailed Review</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Click a question to see full analysis</p>

          {/* Question selector */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            {interview.questions.map((q, i) => (
              <button key={i} onClick={() => setActiveQ(i)} style={{
                padding: '8px 16px', borderRadius: 10, border: '1px solid',
                borderColor: activeQ === i ? scoreColor(q.score) : 'var(--border)',
                background: activeQ === i ? `${scoreColor(q.score)}15` : 'transparent',
                color: activeQ === i ? scoreColor(q.score) : 'var(--text-secondary)',
                fontSize: 13, fontWeight: activeQ === i ? 700 : 400,
                cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
              }}>
                Q{i + 1} · {q.score || 0}/10
              </button>
            ))}
          </div>

          {/* Active question detail */}
          {interview.questions[activeQ] && (() => {
            const q = interview.questions[activeQ];
            return (
              <div style={{ animation: 'fadeInUp 0.3s ease' }}>
                <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid var(--border)', marginBottom: 14 }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', fontWeight: 600 }}>Question</p>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text-primary)' }}>{q.question}</p>
                </div>

                <div style={{ padding: '16px 20px', background: 'rgba(99,179,237,0.04)', borderRadius: 12, border: '1px solid rgba(99,179,237,0.1)', marginBottom: 14 }}>
                  <p style={{ fontSize: 12, color: 'var(--accent-blue)', marginBottom: 6, textTransform: 'uppercase', fontWeight: 600 }}>Your Answer</p>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>{q.answer || 'No answer provided'}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{
                    padding: '10px 20px', borderRadius: 12,
                    background: `${scoreColor(q.score)}15`,
                    border: `1px solid ${scoreColor(q.score)}40`,
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: scoreColor(q.score) }}>{q.score}</span>
                    <div>
                      <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>out of 10</p>
                      <p style={{ fontSize: 13, fontWeight: 600, color: scoreColor(q.score) }}>{scoreLabel(q.score)}</p>
                    </div>
                  </div>
                  {q.feedback?.summary && <p style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>{q.feedback.summary}</p>}
                </div>

                {q.feedback && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                    <div style={{ padding: '14px 16px', background: 'rgba(72,187,120,0.05)', borderRadius: 10, border: '1px solid rgba(72,187,120,0.15)' }}>
                      <p style={{ fontSize: 11, color: 'var(--accent-green)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>✓ Strengths</p>
                      {q.feedback.strengths?.length > 0 ? q.feedback.strengths.map((s, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {s}</p>) : <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>None noted</p>}
                    </div>
                    <div style={{ padding: '14px 16px', background: 'rgba(252,129,129,0.05)', borderRadius: 10, border: '1px solid rgba(252,129,129,0.15)' }}>
                      <p style={{ fontSize: 11, color: 'var(--accent-red)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>⚠ Improve</p>
                      {q.feedback.weaknesses?.length > 0 ? q.feedback.weaknesses.map((w, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {w}</p>) : <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Great work!</p>}
                    </div>
                  </div>
                )}

                {q.feedback?.keywords?.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>Keywords Identified</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {q.feedback.keywords.map((k, i) => <span key={i} className="badge badge-blue">{k}</span>)}
                    </div>
                  </div>
                )}

                {q.feedback?.improvedAnswer && (
                  <details>
                    <summary style={{ fontSize: 13, color: 'var(--accent-purple)', cursor: 'pointer', fontWeight: 600, padding: '8px 0' }}>✦ Ideal Answer</summary>
                    <div style={{ marginTop: 10, padding: '16px', background: 'rgba(124,58,237,0.05)', borderRadius: 10, border: '1px solid rgba(124,58,237,0.15)' }}>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>{q.feedback.improvedAnswer}</p>
                    </div>
                  </details>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
}
