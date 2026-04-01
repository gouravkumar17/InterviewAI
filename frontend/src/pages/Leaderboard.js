import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Loader from '../components/Loader';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user } = useAuth();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/leaderboard').then(({ data }) => setBoard(data.leaderboard || [])).finally(() => setLoading(false));
  }, []);

  const myRank = board.find(e => e.user?._id === user?._id);

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Loader size="lg" text="Loading leaderboard..." /></div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Leaderboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Top performers ranked by average score</p>
        </div>

        {/* My rank */}
        {myRank && (
          <div style={{ marginBottom: 20, padding: '16px 20px', background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(99,179,237,0.08))', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--accent-purple)', minWidth: 36 }}>#{myRank.rank}</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600 }}>Your Rank</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Avg {myRank.avgScore?.toFixed(1)}/10 · {myRank.totalInterviews} interviews</p>
            </div>
            <span className="badge badge-purple">You</span>
          </div>
        )}

        {/* Top 3 podium */}
        {board.length >= 3 && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'flex-end', justifyContent: 'center' }}>
            {[1, 0, 2].map(i => {
              const e = board[i];
              if (!e) return null;
              const heights = [120, 150, 100];
              const isFirst = i === 0;
              return (
                <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                  <p style={{ fontSize: 20, marginBottom: 6 }}>{MEDALS[i]}</p>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', margin: '0 auto 8px',
                    background: `linear-gradient(135deg, ${isFirst ? 'var(--accent-amber)' : 'var(--accent-violet)'}, var(--accent-blue))`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, fontWeight: 700, color: 'white',
                    boxShadow: isFirst ? '0 0 20px rgba(246,173,85,0.4)' : '0 0 16px rgba(124,58,237,0.3)',
                  }}>{e.user?.name?.[0]?.toUpperCase()}</div>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, color: isFirst ? 'var(--accent-amber)' : 'var(--text-primary)' }}>{e.user?.name?.split(' ')[0]}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{e.avgScore?.toFixed(1)}/10</p>
                  <div style={{
                    height: heights[i], borderRadius: '10px 10px 0 0',
                    background: isFirst
                      ? 'linear-gradient(180deg, rgba(246,173,85,0.2), rgba(246,173,85,0.05))'
                      : 'linear-gradient(180deg, rgba(124,58,237,0.15), rgba(124,58,237,0.03))',
                    border: `1px solid ${isFirst ? 'rgba(246,173,85,0.3)' : 'rgba(124,58,237,0.2)'}`,
                    borderBottom: 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: isFirst ? 'var(--accent-amber)' : 'var(--text-secondary)' }}>#{i + 1}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full list */}
        <div className="glass-card" style={{ padding: 20 }}>
          {board.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <span style={{ fontSize: 48, display: 'block', marginBottom: 16, opacity: 0.3 }}>◆</span>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No rankings yet. Complete interviews to appear here!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {board.map((entry, i) => {
                const isMe = entry.user?._id === user?._id;
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 16px', borderRadius: 12,
                    background: isMe ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isMe ? 'rgba(124,58,237,0.25)' : 'var(--border)'}`,
                    transition: 'var(--transition)',
                  }}>
                    <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
                      {i < 3 ? <span style={{ fontSize: 18 }}>{MEDALS[i]}</span> : <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>#{entry.rank}</span>}
                    </div>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-blue))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
                    }}>{entry.user?.name?.[0]?.toUpperCase()}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: isMe ? 'var(--accent-purple)' : 'var(--text-primary)' }}>
                        {entry.user?.name} {isMe && <span style={{ fontSize: 11, color: 'var(--accent-purple)' }}>(You)</span>}
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{entry.totalInterviews} interviews · {entry.streak || 0}🔥 streak</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: entry.avgScore >= 7 ? 'var(--accent-green)' : entry.avgScore >= 5 ? 'var(--accent-amber)' : 'var(--accent-red)' }}>
                        {entry.avgScore?.toFixed(1)}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>/ 10</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
