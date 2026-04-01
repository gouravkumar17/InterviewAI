import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SKILL_OPTIONS = ['DSA', 'MERN', 'React', 'Node.js', 'Python', 'Java', 'System Design', 'HR', 'Behavioral'];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { register } = useAuth();
  const navigate = useNavigate();

  const toggleSkill = (s) => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const addCustomSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills(prev => [...prev, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Fill all fields');
    if (form.password.length < 6) return toast.error('Password min 6 characters');
    setStep(2);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, skills);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: 24, position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'fixed', top: '20%', right: '10%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(159,122,234,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, animation: 'fadeInUp 0.5s ease' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, boxShadow: '0 0 40px rgba(124,58,237,0.4)',
            animation: 'float 3s ease-in-out infinite',
          }}>✦</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
            {step === 1 ? 'Create Account' : 'Select Your Skills'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {step === 1 ? 'Join thousands of interview-ready devs' : 'Help us personalize your experience'}
          </p>
        </div>

        {/* Step indicators */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, justifyContent: 'center' }}>
          {[1, 2].map(s => (
            <div key={s} style={{
              width: s === step ? 32 : 8, height: 8, borderRadius: 4,
              background: s === step ? 'linear-gradient(90deg, var(--accent-violet), var(--accent-blue))' : 'var(--border)',
              transition: 'all 0.3s ease',
            }} />
          ))}
        </div>

        <div style={{
          background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 20,
          padding: 32, backdropFilter: 'blur(20px)',
          boxShadow: 'var(--shadow-lg), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}>
          {step === 1 ? (
            <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>Full Name</label>
                <input className="input" type="text" placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>Email</label>
                <input className="input" type="email" placeholder="john@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>Password</label>
                <input className="input" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-glow" style={{ width: '100%', padding: 14, fontSize: 15, fontWeight: 600, borderRadius: 12, marginTop: 4 }}>
                Continue →
              </button>
            </form>
          ) : (
            <div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Select skills (you can add more later)</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                {SKILL_OPTIONS.map(s => (
                  <button key={s} onClick={() => toggleSkill(s)} style={{
                    padding: '7px 14px', borderRadius: 8, border: '1px solid',
                    borderColor: skills.includes(s) ? 'var(--accent-violet)' : 'var(--border)',
                    background: skills.includes(s) ? 'rgba(124,58,237,0.15)' : 'transparent',
                    color: skills.includes(s) ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                  }}>{skills.includes(s) ? '✓ ' : ''}{s}</button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                <input className="input" placeholder="Add custom skill..." value={customSkill} onChange={e => setCustomSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())} style={{ flex: 1 }} />
                <button onClick={addCustomSkill} className="btn btn-ghost" style={{ flexShrink: 0 }}>+</button>
              </div>

              {skills.length > 0 && (
                <div style={{ marginBottom: 20, padding: '10px 14px', background: 'rgba(72,187,120,0.06)', borderRadius: 10, border: '1px solid rgba(72,187,120,0.15)' }}>
                  <p style={{ fontSize: 12, color: 'var(--accent-green)' }}>✓ {skills.length} skill{skills.length > 1 ? 's' : ''} selected: {skills.join(', ')}</p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setStep(1)} className="btn btn-ghost" style={{ flex: 1, padding: 14 }}>← Back</button>
                <button onClick={handleSubmit} disabled={loading} className="btn btn-glow" style={{ flex: 2, padding: 14, fontSize: 15, fontWeight: 600, borderRadius: 12 }}>
                  {loading ? <><span className="spinner" style={{ width: 18, height: 18 }} /> Creating...</> : '✦ Create Account'}
                </button>
              </div>
            </div>
          )}

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>Sign in →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
