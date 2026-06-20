import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getHistory } from '../lib/api.js';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory().then(d => { setSessions(d); setLoading(false); });
  }, []);

  function formatDate(ts) {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatDuration(start, end) {
    if (!end) return 'In progress';
    const mins = Math.round((end - start) / 60000);
    return `${mins} min`;
  }

  const scoreColor = (s) => !s ? 'var(--text-dim)' : s >= 8 ? 'var(--green)' : s >= 6 ? '#7c6af7' : s >= 4 ? 'var(--amber)' : 'var(--red)';

  return (
    <div className="page">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>Past sessions</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Your interview practice history.</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
          <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <p style={{ fontSize: 32, marginBottom: 12 }}>🎯</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 8 }}>No sessions yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>Complete your first practice session to see it here.</p>
          <Link to="/setup"><button className="btn-primary">Start practicing →</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sessions.map(s => (
            <Link key={s.id} to={`/results/${s.id}`} style={{ display: 'block' }}>
              <div className="card" style={{
                display: 'flex', alignItems: 'center', gap: 16,
                transition: 'border-color 0.15s, background 0.15s',
                cursor: 'pointer',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  background: s.overall_score ? `${scoreColor(s.overall_score)}20` : 'var(--bg-elevated)',
                  border: `1.5px solid ${scoreColor(s.overall_score)}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
                  color: scoreColor(s.overall_score),
                }}>
                  {s.overall_score ? s.overall_score.toFixed(1) : '—'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: 15, marginBottom: 3, textTransform: 'capitalize' }}>
                    {s.role?.replace(/-/g, ' ')}
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {s.focus} · {s.level} · {s.total_questions} questions
                  </p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 2 }}>{formatDate(s.started_at)}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>{formatDuration(s.started_at, s.ended_at)}</p>
                </div>
                <span style={{ color: 'var(--text-dim)', fontSize: 18 }}>→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
