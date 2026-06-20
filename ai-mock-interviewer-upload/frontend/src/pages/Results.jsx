import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSession } from '../lib/api.js';

const HIRE_COLORS = {
  'Strong Hire': 'var(--green)',
  'Hire': '#7c6af7',
  'Borderline': 'var(--amber)',
  'No Hire': 'var(--red)',
};

export default function Results() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    getSession(sessionId).then(setSession);
  }, [sessionId]);

  if (!session) return (
    <div className="page" style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  );

  const answered = session.questions?.filter(q => q.answer_text) || [];
  const avgScore = answered.length
    ? Math.round((answered.reduce((s, q) => s + (q.score || 0), 0) / answered.length) * 10) / 10
    : 0;

  const overallScore = session.overall_score;
  const scoreColor = overallScore >= 8 ? 'var(--green)' : overallScore >= 6 ? '#7c6af7' : overallScore >= 4 ? 'var(--amber)' : 'var(--red)';

  // Try to parse the last question's feedback for summary data
  const lastFeedback = answered.length > 0 && answered[answered.length - 1].feedback;

  return (
    <div className="page">
      <div style={{ marginBottom: 8 }}>
        <Link to="/" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          ← Home
        </Link>
      </div>

      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Session complete</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
          {session.role?.replace(/-/g, ' ')} · {session.level} · {session.focus}
        </p>
      </div>

      {/* Score summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 28 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Overall score</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, color: scoreColor }}>
            {overallScore ? overallScore.toFixed(1) : avgScore}
            <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 400 }}>/10</span>
          </p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Questions answered</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700 }}>{answered.length}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg per question</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700 }}>{avgScore}</p>
        </div>
      </div>

      {/* Per-question breakdown */}
      <div style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>Question breakdown</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {answered.map((q, i) => {
            const sc = q.score || 0;
            const c = sc >= 8 ? 'var(--green)' : sc >= 6 ? '#7c6af7' : sc >= 4 ? 'var(--amber)' : 'var(--red)';
            const isOpen = expanded === i;
            const fb = q.feedback;
            return (
              <div key={q.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <button
                  onClick={() => setExpanded(isOpen ? null : i)}
                  style={{
                    width: '100%', background: 'none', display: 'flex',
                    alignItems: 'center', gap: 16, padding: '16px 20px',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                    background: `${c}20`, border: `1.5px solid ${c}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: c,
                  }}>{sc}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>
                      Q{q.question_number}: {q.question_text}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {q.answer_text}
                    </p>
                  </div>
                  <span style={{ color: 'var(--text-dim)', fontSize: 18, flexShrink: 0 }}>{isOpen ? '▲' : '▼'}</span>
                </button>

                {isOpen && fb && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--border)' }} className="fade-in">
                    <div style={{ paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div style={{ background: 'var(--green-dim)', borderRadius: 10, padding: '12px 14px' }}>
                          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Strengths</p>
                          {fb.strengths?.map((s, j) => <p key={j} style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>→ {s}</p>)}
                        </div>
                        <div style={{ background: 'var(--amber-dim)', borderRadius: 10, padding: '12px 14px' }}>
                          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>To improve</p>
                          {fb.improvements?.map((s, j) => <p key={j} style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>→ {s}</p>)}
                        </div>
                      </div>
                      {fb.ideal_answer_hint && (
                        <div style={{ background: 'var(--accent-dim)', borderRadius: 10, padding: '12px 14px' }}>
                          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Ideal answer hint</p>
                          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{fb.ideal_answer_hint}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 4 }}>Keep practicing</p>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Consistent reps are how you get comfortable under pressure.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/history"><button className="btn-ghost">View history</button></Link>
          <Link to="/setup"><button className="btn-primary">New session →</button></Link>
        </div>
      </div>

    </div>
  );
}
