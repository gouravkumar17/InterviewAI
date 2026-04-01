import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import Timer from '../components/Timer';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const SKILLS = ['DSA', 'MERN', 'React', 'Node.js', 'Python', 'Java', 'System Design', 'HR', 'Behavioral'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const TYPES = ['technical', 'hr', 'behavioral', 'dsa'];

export default function Interview() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('setup'); // setup | loading | active | submitting
  const [config, setConfig] = useState({ skill: params.get('skill') || '', difficulty: 'medium', type: 'technical', count: 5 });
  const [interview, setInterview] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [currentEval, setCurrentEval] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const textareaRef = useRef(null);

  const TIMER_DURATION = config.difficulty === 'easy' ? 120 : config.difficulty === 'hard' ? 300 : 180;

  const startInterview = async () => {
    if (!config.skill) return toast.error('Please select a skill');
    setPhase('loading');
    try {
      const { data } = await api.post('/interview/start', config);
      setInterview(data.interview);
      setStartTime(Date.now());
      setQuestionStartTime(Date.now());
      setPhase('active');
      toast.success('Interview started! Good luck 🎯');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start interview');
      setPhase('setup');
    }
  };

  const submitAnswer = async () => {
    if (submitted[currentIdx]) { goNext(); return; }
    const answer = answers[currentIdx] || '';
    if (!answer.trim()) return toast.error('Please write an answer before submitting');
    setEvalLoading(true);
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    try {
      const { data } = await api.post('/interview/submit-answer', {
        interviewId: interview._id,
        questionIndex: currentIdx,
        answer,
        timeSpent,
      });
      setCurrentEval(data.evaluation);
      setSubmitted(prev => ({ ...prev, [currentIdx]: true }));
      toast.success(`Scored ${data.evaluation.score}/10!`);
    } catch (err) {
      toast.error('Evaluation failed, please try again');
    } finally { setEvalLoading(false); }
  };

  const goNext = () => {
    if (currentIdx < interview.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setCurrentEval(null);
      setQuestionStartTime(Date.now());
      textareaRef.current?.focus();
    }
  };

  const goPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
      setCurrentEval(null);
    }
  };

  const finishInterview = async () => {
    setPhase('submitting');
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    try {
      const { data } = await api.post('/interview/complete', { interviewId: interview._id, totalTime });
      toast.success('Interview completed!');
      navigate(`/result/${interview._id}`);
    } catch (err) {
      toast.error('Failed to complete interview');
      setPhase('active');
    }
  };

  const handleTimeout = () => {
    if (!submitted[currentIdx]) {
      toast('Time up! Auto-submitting...', { icon: '⏰' });
      submitAnswer();
    }
  };

  if (phase === 'loading') return <Layout><div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><Loader size="lg" text="Generating questions with AI..." /></div></Layout>;
  if (phase === 'submitting') return <Layout><div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><Loader size="lg" text="Saving your results..." /></div></Layout>;

  if (phase === 'setup') {
    return (
      <Layout>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Configure Interview</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Customize your AI-powered mock interview</p>
          </div>

          <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Skill */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Skill / Topic</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {SKILLS.map(s => (
                  <button key={s} onClick={() => setConfig({ ...config, skill: s })} style={{
                    padding: '8px 16px', borderRadius: 10, border: '1px solid',
                    borderColor: config.skill === s ? 'var(--accent-violet)' : 'var(--border)',
                    background: config.skill === s ? 'rgba(124,58,237,0.15)' : 'transparent',
                    color: config.skill === s ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                  }}>{s}</button>
                ))}
              </div>
              <input className="input" placeholder="Or type custom skill..." value={config.skill} onChange={e => setConfig({ ...config, skill: e.target.value })} />
            </div>

            {/* Difficulty */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Difficulty</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {DIFFICULTIES.map(d => {
                  const colors = { easy: 'var(--accent-green)', medium: 'var(--accent-amber)', hard: 'var(--accent-red)' };
                  const active = config.difficulty === d;
                  return (
                    <button key={d} onClick={() => setConfig({ ...config, difficulty: d })} style={{
                      flex: 1, padding: '12px', borderRadius: 10, border: '1px solid',
                      borderColor: active ? colors[d] : 'var(--border)',
                      background: active ? `${colors[d]}18` : 'transparent',
                      color: active ? colors[d] : 'var(--text-secondary)',
                      fontSize: 14, fontWeight: active ? 700 : 400, cursor: 'pointer',
                      fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                      textTransform: 'capitalize',
                    }}>{d}</button>
                  );
                })}
              </div>
            </div>

            {/* Type */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Question Type</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {TYPES.map(t => (
                  <button key={t} onClick={() => setConfig({ ...config, type: t })} style={{
                    padding: '9px 18px', borderRadius: 10, border: '1px solid',
                    borderColor: config.type === t ? 'var(--accent-blue)' : 'var(--border)',
                    background: config.type === t ? 'rgba(99,179,237,0.1)' : 'transparent',
                    color: config.type === t ? 'var(--accent-blue)' : 'var(--text-secondary)',
                    fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                    textTransform: 'capitalize',
                  }}>{t}</button>
                ))}
              </div>
            </div>

            {/* Count */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Number of Questions — <span style={{ color: 'var(--accent-blue)' }}>{config.count}</span>
              </label>
              <input type="range" min="3" max="10" value={config.count} onChange={e => setConfig({ ...config, count: parseInt(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--accent-violet)', cursor: 'pointer' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>3 (Quick)</span><span>10 (Full)</span>
              </div>
            </div>

            {/* Summary */}
            <div style={{ padding: '16px 20px', background: 'rgba(124,58,237,0.06)', borderRadius: 12, border: '1px solid rgba(124,58,237,0.15)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{config.count} {config.difficulty}</strong> {config.type} questions on{' '}
                <strong style={{ color: 'var(--accent-blue)' }}>{config.skill || '?'}</strong> · {TIMER_DURATION / 60}min per question
              </p>
            </div>

            <button onClick={startInterview} disabled={!config.skill} className="btn btn-glow" style={{ width: '100%', padding: 16, fontSize: 16, fontWeight: 700, borderRadius: 14 }}>
              ▷ Begin Interview
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  // Active interview
  const q = interview.questions[currentIdx];
  const isAnswered = !!submitted[currentIdx];
  const isLast = currentIdx === interview.questions.length - 1;
  const allAnswered = Object.keys(submitted).length >= interview.questions.length;
  const progress = ((currentIdx + 1) / interview.questions.length) * 100;

  const scoreColor = (s) => s >= 7 ? 'var(--accent-green)' : s >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)';

  return (
    <Layout>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        {/* Header bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{interview.skill} · {interview.difficulty} · {interview.type}</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
              Question {currentIdx + 1} <span style={{ color: 'var(--text-muted)' }}>/ {interview.questions.length}</span>
            </h2>
          </div>
          <Timer key={currentIdx} duration={TIMER_DURATION} onTimeout={handleTimeout} paused={isAnswered} />
        </div>

        {/* Progress bar */}
        <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, marginBottom: 24, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent-violet), var(--accent-blue))', borderRadius: 2, transition: 'width 0.4s ease' }} />
        </div>

        {/* Question dots */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
          {interview.questions.map((_, i) => (
            <div key={i} style={{
              width: 28, height: 28, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'var(--transition)',
              background: i === currentIdx ? 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))' : submitted[i] ? 'rgba(72,187,120,0.2)' : 'var(--bg-card)',
              border: `1px solid ${i === currentIdx ? 'transparent' : submitted[i] ? 'rgba(72,187,120,0.3)' : 'var(--border)'}`,
              color: i === currentIdx ? 'white' : submitted[i] ? 'var(--accent-green)' : 'var(--text-muted)',
            }} onClick={() => { setCurrentIdx(i); setCurrentEval(null); }}>{i + 1}</div>
          ))}
        </div>

        {/* Question card */}
        <div className="glass-card" style={{ padding: 28, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <span className={`badge badge-${config.difficulty === 'easy' ? 'green' : config.difficulty === 'hard' ? 'red' : 'amber'}`}>{q.difficulty}</span>
            <span className="badge badge-blue">{q.type}</span>
          </div>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--text-primary)', fontWeight: 500 }}>{q.question}</p>
        </div>

        {/* Answer area */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Your Answer</label>
          <textarea
            ref={textareaRef}
            className="input"
            rows={8}
            placeholder="Type your answer here... Be detailed and structured. Use examples where applicable."
            value={answers[currentIdx] || ''}
            onChange={e => setAnswers(prev => ({ ...prev, [currentIdx]: e.target.value }))}
            disabled={isAnswered}
            style={{ resize: 'vertical', minHeight: 160, lineHeight: 1.7, opacity: isAnswered ? 0.6 : 1 }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(answers[currentIdx] || '').length} characters</p>
            <div style={{ display: 'flex', gap: 10 }}>
              {currentIdx > 0 && <button onClick={goPrev} className="btn btn-ghost" style={{ padding: '10px 18px' }}>← Prev</button>}
              {!isAnswered ? (
                <button onClick={submitAnswer} disabled={evalLoading || !answers[currentIdx]?.trim()} className="btn btn-glow" style={{ padding: '10px 24px' }}>
                  {evalLoading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Evaluating...</> : '✓ Submit Answer'}
                </button>
              ) : (
                <button onClick={isLast ? undefined : goNext} disabled={isLast} onClick={isLast ? undefined : goNext} className="btn btn-primary" style={{ padding: '10px 24px' }}>
                  {isLast ? 'Last Question' : 'Next →'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Evaluation result */}
        {currentEval && (
          <div className="glass-card" style={{ padding: 24, marginBottom: 16, animation: 'fadeInUp 0.4s ease', borderColor: 'rgba(99,179,237,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: `${scoreColor(currentEval.score)}18`,
                border: `2px solid ${scoreColor(currentEval.score)}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column',
              }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: scoreColor(currentEval.score) }}>{currentEval.score}</span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>/10</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>AI Evaluation</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{currentEval.summary}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div style={{ padding: '14px', background: 'rgba(72,187,120,0.05)', borderRadius: 10, border: '1px solid rgba(72,187,120,0.15)' }}>
                <p style={{ fontSize: 11, color: 'var(--accent-green)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>✓ Strengths</p>
                {currentEval.strengths?.map((s, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {s}</p>)}
              </div>
              <div style={{ padding: '14px', background: 'rgba(252,129,129,0.05)', borderRadius: 10, border: '1px solid rgba(252,129,129,0.15)' }}>
                <p style={{ fontSize: 11, color: 'var(--accent-red)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>⚠ Improve</p>
                {currentEval.weaknesses?.map((w, i) => <p key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>· {w}</p>)}
              </div>
            </div>

            {currentEval.keywords?.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>Keywords Used</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {currentEval.keywords.map((k, i) => <span key={i} className="badge badge-blue">{k}</span>)}
                </div>
              </div>
            )}

            {currentEval.improvedAnswer && (
              <details style={{ marginTop: 8 }}>
                <summary style={{ fontSize: 13, color: 'var(--accent-purple)', cursor: 'pointer', fontWeight: 600, padding: '8px 0' }}>✦ View Improved Answer</summary>
                <div style={{ marginTop: 12, padding: '14px', background: 'rgba(124,58,237,0.05)', borderRadius: 10, border: '1px solid rgba(124,58,237,0.15)' }}>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{currentEval.improvedAnswer}</p>
                </div>
              </details>
            )}
          </div>
        )}

        {/* Finish */}
        {allAnswered && (
          <div style={{ marginTop: 16, padding: '20px', background: 'linear-gradient(135deg, rgba(72,187,120,0.08), rgba(124,58,237,0.08))', borderRadius: 14, border: '1px solid rgba(72,187,120,0.2)', textAlign: 'center' }}>
            <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>🎉 All questions answered!</p>
            <button onClick={finishInterview} className="btn btn-glow" style={{ padding: '14px 36px', fontSize: 15, fontWeight: 700 }}>
              ✦ View Full Results
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
