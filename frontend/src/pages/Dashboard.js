import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, BarChart, Bar, Cell } from 'recharts';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Loader from '../components/Loader';

const StatCard = ({ label, value, sub, color, icon }) => (
  <div className="stat-card" style={{ cursor: 'default' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
      <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</p>
      <span style={{ fontSize: 20, opacity: 0.7 }}>{icon}</span>
    </div>
    <p style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: color || 'var(--text-primary)', marginBottom: 4 }}>{value}</p>
    {sub && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub}</p>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-blue)' }}>{payload[0].value?.toFixed(1)}</p>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, historyRes] = await Promise.all([
          api.get('/user/profile'),
          api.get('/interview/history?limit=5'),
        ]);
        setAnalytics(profileRes.data.analytics);
        setRecentInterviews(historyRes.data.interviews || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Loader size="lg" text="Loading dashboard..." /></div></Layout>;

  const progressData = analytics?.progressData?.slice(-10).map((d, i) => ({
    name: new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    score: d.score,
  })) || [];

  const skillData = analytics?.skillPerformance?.map(s => ({
    subject: s.skill, A: s.avgScore, fullMark: 10,
  })) || [];

  const scoreColor = (score) => score >= 7 ? 'var(--accent-green)' : score >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)';

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Layout>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 4 }}>{greeting()},</p>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>
                {user?.name} <span style={{ opacity: 0.4 }}>✦</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                {user?.totalInterviews === 0
                  ? "You haven't taken any interviews yet. Let's start!"
                  : `${user?.totalInterviews} interview${user?.totalInterviews > 1 ? 's' : ''} completed · Avg score ${user?.avgScore?.toFixed(1) || 0}/10`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => navigate('/interview')} className="btn btn-glow" style={{ padding: '12px 24px', fontSize: 14 }}>
                ▷ Start Interview
              </button>
              <button onClick={() => navigate('/interview/chat')} className="btn btn-ghost" style={{ padding: '12px 20px', fontSize: 14 }}>
                ◈ Chat Mode
              </button>
            </div>
          </div>
        </div>

        {/* Streak banner */}
        {user?.streak > 0 && (
          <div style={{
            marginBottom: 24, padding: '14px 20px',
            background: 'linear-gradient(135deg, rgba(246,173,85,0.1), rgba(124,58,237,0.1))',
            border: '1px solid rgba(246,173,85,0.2)', borderRadius: 14,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 24 }}>🔥</span>
            <div>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-amber)' }}>{user.streak} Day Streak!</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Keep it up — consistency is key</p>
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
          <StatCard label="Total Interviews" value={user?.totalInterviews || 0} icon="▷" sub="Completed sessions" color="var(--text-primary)" />
          <StatCard label="Average Score" value={`${user?.avgScore?.toFixed(1) || '0.0'}/10`} icon="◎" sub="Overall performance" color={user?.avgScore >= 7 ? 'var(--accent-green)' : user?.avgScore >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)'} />
          <StatCard label="Skills Tracked" value={analytics?.skillPerformance?.length || user?.skills?.length || 0} icon="◆" sub="Active skill areas" color="var(--accent-purple)" />
          <StatCard label="Best Score" value={`${analytics?.bestScore?.toFixed(1) || '0.0'}/10`} icon="★" sub="Personal best" color="var(--accent-amber)" />
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: progressData.length > 0 ? '1fr 380px' : '1fr', gap: 20, marginBottom: 28 }}>
          {/* Progress Line */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>Score Progress</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Your performance over time</p>
            {progressData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={progressData}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="score" stroke="url(#lineGrad)" strokeWidth={2.5} dot={{ fill: 'var(--accent-blue)', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="var(--accent-violet)" />
                      <stop offset="100%" stopColor="var(--accent-cyan)" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                <span style={{ fontSize: 40, opacity: 0.3 }}>📈</span>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Complete interviews to see progress</p>
                <button onClick={() => navigate('/interview')} className="btn btn-ghost" style={{ fontSize: 13 }}>Start Now →</button>
              </div>
            )}
          </div>

          {/* Skill Radar */}
          {skillData.length > 0 && (
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>Skill Radar</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Performance by skill area</p>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={skillData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                  <Radar name="Score" dataKey="A" stroke="var(--accent-violet)" fill="var(--accent-violet)" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Interviews */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 2 }}>Recent Interviews</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Your latest sessions</p>
            </div>
            {recentInterviews.length > 0 && (
              <button onClick={() => navigate('/history')} className="btn btn-ghost" style={{ fontSize: 12, padding: '7px 14px' }}>View All →</button>
            )}
          </div>

          {recentInterviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <span style={{ fontSize: 48, display: 'block', marginBottom: 16, opacity: 0.3 }}>◎</span>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>No interviews yet</p>
              <button onClick={() => navigate('/interview')} className="btn btn-primary">Start Your First Interview →</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentInterviews.map(iv => (
                <div key={iv._id}
                  onClick={() => navigate(`/result/${iv._id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', borderRadius: 12,
                    background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'var(--border-glow)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(99,179,237,0.2))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                    }}>▷</div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{iv.skill}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {iv.difficulty} · {iv.type} · {new Date(iv.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: scoreColor(iv.avgScore) }}>{iv.avgScore?.toFixed(1)}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>/ 10</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick start skill chips */}
        {user?.skills?.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>QUICK START</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user.skills.map(skill => (
                <button key={skill} onClick={() => navigate(`/interview?skill=${skill}`)} className="badge badge-purple" style={{ cursor: 'pointer', padding: '7px 14px', fontSize: 12, transition: 'var(--transition)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(159,122,234,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(159,122,234,0.15)'}>
                  {skill} →
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
