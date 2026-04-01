import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const SKILLS = ['DSA', 'MERN', 'React', 'Python', 'System Design', 'HR', 'Behavioral'];

export default function ChatInterview() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('setup');
  const [config, setConfig] = useState({ skill: '', difficulty: 'medium' });
  const [interview, setInterview] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [msgCount, setMsgCount] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const MAX_MESSAGES = 20;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const startSession = async () => {
    if (!config.skill) return toast.error('Select a skill');
    setLoading(true);
    try {
      const { data } = await api.post('/interview/start', { ...config, count: 1, type: 'technical', mode: 'chat' });
      setInterview(data.interview);
      const intro = { role: 'ai', content: `Hello! I'm your AI interviewer today. We'll have a ${config.difficulty} level ${config.skill} session. I'll ask you questions and follow up based on your responses. Ready to begin?\n\nLet's start: **${data.interview.questions[0]?.question || 'Tell me about yourself.'}**`, ts: Date.now() };
      setMessages([intro]);
      setPhase('active');
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch (err) {
      toast.error('Failed to start session');
    } finally { setLoading(false); }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    if (msgCount >= MAX_MESSAGES) { toast('Session limit reached — wrapping up!', { icon: '⏰' }); return; }

    const userMsg = { role: 'user', content: input.trim(), ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input.trim();
    setInput('');
    setMsgCount(prev => prev + 1);
    setLoading(true);

    const history = [...messages, userMsg].map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content }));

    try {
      const { data } = await api.post('/ai/chat', { interviewId: interview._id, conversationHistory: history, message: currentInput });
      setMessages(prev => [...prev, { role: 'ai', content: data.response, ts: Date.now() }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'I had trouble processing that. Could you rephrase your answer?', ts: Date.now() }]);
    } finally { setLoading(false); setTimeout(() => inputRef.current?.focus(), 100); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  if (phase === 'setup') {
    return (
      <Layout>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Chat Interview</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Conversational AI interview — dynamic follow-up questions</p>
          </div>

          <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase' }}>Topic</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {SKILLS.map(s => (
                  <button key={s} onClick={() => setConfig({ ...config, skill: s })} style={{
                    padding: '8px 14px', borderRadius: 10, border: '1px solid',
                    borderColor: config.skill === s ? 'var(--accent-violet)' : 'var(--border)',
                    background: config.skill === s ? 'rgba(124,58,237,0.15)' : 'transparent',
                    color: config.skill === s ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                  }}>{s}</button>
                ))}
              </div>
              <input className="input" placeholder="Custom topic..." value={config.skill} onChange={e => setConfig({ ...config, skill: e.target.value })} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase' }}>Difficulty</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['easy', 'medium', 'hard'].map(d => {
                  const c = { easy: 'var(--accent-green)', medium: 'var(--accent-amber)', hard: 'var(--accent-red)' }[d];
                  return (
                    <button key={d} onClick={() => setConfig({ ...config, difficulty: d })} style={{
                      flex: 1, padding: 12, borderRadius: 10, border: '1px solid',
                      borderColor: config.difficulty === d ? c : 'var(--border)',
                      background: config.difficulty === d ? `${c}18` : 'transparent',
                      color: config.difficulty === d ? c : 'var(--text-secondary)',
                      fontSize: 14, fontWeight: config.difficulty === d ? 700 : 400,
                      cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                      textTransform: 'capitalize',
                    }}>{d}</button>
                  );
                })}
              </div>
            </div>

            <div style={{ padding: '14px', background: 'rgba(99,179,237,0.05)', borderRadius: 10, border: '1px solid rgba(99,179,237,0.1)' }}>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>💬 Up to {MAX_MESSAGES} messages · AI follows up on your answers · Natural conversation flow</p>
            </div>

            <button onClick={startSession} disabled={!config.skill || loading} className="btn btn-glow" style={{ width: '100%', padding: 16, fontSize: 15, fontWeight: 700, borderRadius: 12 }}>
              {loading ? <><span className="spinner" style={{ width: 18, height: 18 }} /> Starting...</> : '◈ Begin Chat Interview'}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: 760, margin: '0 auto', height: 'calc(100vh - 96px)', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Chat Interview</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{config.skill} · {config.difficulty} · {msgCount}/{MAX_MESSAGES} messages</p>
          </div>
          <div style={{ display: 'flex', align: 'center', gap: 8 }}>
            <div style={{ padding: '6px 12px', background: 'rgba(72,187,120,0.1)', borderRadius: 20, border: '1px solid rgba(72,187,120,0.2)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-green)', animation: 'pulse-glow 2s infinite' }} />
              <span style={{ fontSize: 12, color: 'var(--accent-green)', fontWeight: 600 }}>Live</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(msgCount / MAX_MESSAGES) * 100}%`, background: 'linear-gradient(90deg, var(--accent-violet), var(--accent-blue))', transition: 'width 0.4s ease', borderRadius: 2 }} />
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 16, paddingRight: 4 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, animation: 'fadeInUp 0.3s ease', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: msg.role === 'ai' ? 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))' : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-green))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, boxShadow: msg.role === 'ai' ? '0 0 15px rgba(124,58,237,0.3)' : 'none',
              }}>
                {msg.role === 'ai' ? '✦' : '◉'}
              </div>
              <div style={{
                maxWidth: '75%',
                padding: '14px 18px',
                borderRadius: msg.role === 'ai' ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                background: msg.role === 'ai' ? 'var(--bg-glass)' : 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(99,179,237,0.15))',
                border: `1px solid ${msg.role === 'ai' ? 'var(--border)' : 'rgba(124,58,237,0.25)'}`,
                backdropFilter: 'blur(10px)',
              }}>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>{new Date(msg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: 12, animation: 'fadeIn 0.3s ease' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>✦</div>
              <div style={{ padding: '14px 18px', borderRadius: '4px 16px 16px 16px', background: 'var(--bg-glass)', border: '1px solid var(--border)', display: 'flex', gap: 6, alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-blue)', animation: `float 1.4s ease-in-out infinite`, animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <textarea
              ref={inputRef}
              className="input"
              rows={2}
              placeholder="Type your answer... (Enter to send, Shift+Enter for newline)"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading || msgCount >= MAX_MESSAGES}
              style={{ flex: 1, resize: 'none', lineHeight: 1.5 }}
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading || msgCount >= MAX_MESSAGES} className="btn btn-glow" style={{ padding: '0 20px', flexShrink: 0, alignSelf: 'stretch' }}>
              {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : '→'}
            </button>
          </div>
          {msgCount >= MAX_MESSAGES && (
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>Session complete!</p>
              <button onClick={() => navigate('/dashboard')} className="btn btn-primary">← Back to Dashboard</button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
