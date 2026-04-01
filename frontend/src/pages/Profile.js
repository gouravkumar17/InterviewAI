import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const SKILL_OPTIONS = ['DSA', 'MERN', 'React', 'Node.js', 'Python', 'Java', 'System Design', 'HR', 'Behavioral'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', targetRole: user?.targetRole || '', experience: user?.experience || 'fresher' });
  const [skills, setSkills] = useState(user?.skills || []);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [tab, setTab] = useState('profile');

  const toggleSkill = (s) => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const addCustomSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills(prev => [...prev, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await api.put('/user/profile', { ...form, skills: JSON.stringify(skills) });
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally { setLoading(false); }
  };

  const handleAnalyzeResume = async () => {
    if (!resumeText.trim()) return toast.error('Paste your resume text');
    setAnalyzing(true);
    try {
      const { data } = await api.post('/user/analyze-resume', { resumeText });
      setResumeAnalysis(data.analysis);
      toast.success('Resume analyzed!');
    } catch (err) {
      toast.error('Analysis failed');
    } finally { setAnalyzing(false); }
  };

  const tabs = [
    { id: 'profile', label: '◉ Profile' },
    { id: 'skills', label: '◆ Skills' },
    { id: 'resume', label: '◎ Resume AI' },
  ];

  return (
    <Layout>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Your Profile</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage your account and preferences</p>
        </div>

        {/* User header card */}
        <div style={{ marginBottom: 24, padding: '20px 24px', background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 16, backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 60, height: 60, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 700, color: 'white',
            boxShadow: '0 0 20px rgba(124,58,237,0.3)',
          }}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 2 }}>{user?.name}</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user?.email}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <span className="badge badge-purple">{user?.totalInterviews || 0} interviews</span>
              <span className="badge badge-blue">Avg {user?.avgScore?.toFixed(1) || 0}/10</span>
              {user?.streak > 0 && <span className="badge badge-amber">🔥 {user.streak} day streak</span>}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-secondary)', padding: 4, borderRadius: 12, border: '1px solid var(--border)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: '9px', borderRadius: 9, border: 'none',
              background: tab === t.id ? 'var(--bg-glass)' : 'transparent',
              color: tab === t.id ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: 13, fontWeight: tab === t.id ? 600 : 400,
              cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
              boxShadow: tab === t.id ? 'var(--shadow-sm)' : 'none',
            }}>{t.label}</button>
          ))}
        </div>

        {/* Profile tab */}
        {tab === 'profile' && (
          <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>Target Role</label>
              <input className="input" value={form.targetRole} onChange={e => setForm({ ...form, targetRole: e.target.value })} placeholder="e.g. Senior Frontend Engineer" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase' }}>Experience Level</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['fresher', 'junior', 'mid', 'senior'].map(exp => (
                  <button key={exp} onClick={() => setForm({ ...form, experience: exp })} style={{
                    flex: 1, padding: '10px', borderRadius: 10, border: '1px solid',
                    borderColor: form.experience === exp ? 'var(--accent-blue)' : 'var(--border)',
                    background: form.experience === exp ? 'rgba(99,179,237,0.1)' : 'transparent',
                    color: form.experience === exp ? 'var(--accent-blue)' : 'var(--text-secondary)',
                    fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)',
                    transition: 'var(--transition)', textTransform: 'capitalize',
                  }}>{exp}</button>
                ))}
              </div>
            </div>
            <button onClick={handleSave} disabled={loading} className="btn btn-glow" style={{ padding: 14, fontSize: 15, fontWeight: 600 }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Saving...</> : '✓ Save Changes'}
            </button>
          </div>
        )}

        {/* Skills tab */}
        {tab === 'skills' && (
          <div className="glass-card" style={{ padding: 28 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Select your skills to personalize interview questions</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
              {SKILL_OPTIONS.map(s => (
                <button key={s} onClick={() => toggleSkill(s)} style={{
                  padding: '8px 16px', borderRadius: 10, border: '1px solid',
                  borderColor: skills.includes(s) ? 'var(--accent-violet)' : 'var(--border)',
                  background: skills.includes(s) ? 'rgba(124,58,237,0.15)' : 'transparent',
                  color: skills.includes(s) ? 'var(--accent-purple)' : 'var(--text-secondary)',
                  fontSize: 13, fontWeight: skills.includes(s) ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                }}>{skills.includes(s) ? '✓ ' : ''}{s}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              <input className="input" placeholder="Add custom skill..." value={customSkill} onChange={e => setCustomSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())} style={{ flex: 1 }} />
              <button onClick={addCustomSkill} className="btn btn-ghost">+</button>
            </div>
            {skills.length > 0 && (
              <div style={{ marginBottom: 20, padding: '12px 16px', background: 'rgba(72,187,120,0.06)', borderRadius: 10, border: '1px solid rgba(72,187,120,0.15)' }}>
                <p style={{ fontSize: 12, color: 'var(--accent-green)' }}>Selected: {skills.join(' · ')}</p>
              </div>
            )}
            <button onClick={handleSave} disabled={loading} className="btn btn-glow" style={{ padding: 14, fontSize: 15, width: '100%' }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Saving...</> : '✓ Save Skills'}
            </button>
          </div>
        )}

        {/* Resume tab */}
        {tab === 'resume' && (
          <div className="glass-card" style={{ padding: 28 }}>
            <div style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(99,179,237,0.05)', borderRadius: 10, border: '1px solid rgba(99,179,237,0.1)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📄 Paste your resume text below and AI will analyze it for skills, strengths, and interview preparation areas.</p>
            </div>
            <textarea className="input" rows={10} placeholder="Paste your resume content here..." value={resumeText} onChange={e => setResumeText(e.target.value)}
              style={{ resize: 'vertical', minHeight: 200, lineHeight: 1.7, marginBottom: 14 }} />
            <button onClick={handleAnalyzeResume} disabled={analyzing} className="btn btn-glow" style={{ width: '100%', padding: 14, fontSize: 15, marginBottom: 20 }}>
              {analyzing ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Analyzing...</> : '✦ Analyze with AI'}
            </button>

            {resumeAnalysis && (
              <div style={{ animation: 'fadeInUp 0.4s ease', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ padding: '16px', background: 'rgba(124,58,237,0.05)', borderRadius: 12, border: '1px solid rgba(124,58,237,0.15)' }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-purple)', textTransform: 'uppercase', marginBottom: 8 }}>Detected Skills</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {resumeAnalysis.skills?.map((s, i) => <span key={i} className="badge badge-purple">{s}</span>)}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ padding: '14px', background: 'rgba(72,187,120,0.05)', borderRadius: 10, border: '1px solid rgba(72,187,120,0.15)' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)', textTransform: 'uppercase', marginBottom: 8 }}>Strengths</p>
                    {resumeAnalysis.strengths?.map((s, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {s}</p>)}
                  </div>
                  <div style={{ padding: '14px', background: 'rgba(246,173,85,0.05)', borderRadius: 10, border: '1px solid rgba(246,173,85,0.15)' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: 8 }}>Improvements</p>
                    {resumeAnalysis.improvements?.map((s, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {s}</p>)}
                  </div>
                </div>
                {resumeAnalysis.recommendedRoles?.length > 0 && (
                  <div style={{ padding: '14px', background: 'rgba(99,179,237,0.05)', borderRadius: 10, border: '1px solid rgba(99,179,237,0.1)' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-blue)', textTransform: 'uppercase', marginBottom: 8 }}>Recommended Roles</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {resumeAnalysis.recommendedRoles.map((r, i) => <span key={i} className="badge badge-blue">{r}</span>)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
