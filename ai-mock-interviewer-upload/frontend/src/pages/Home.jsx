import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '🎯', title: 'Role-specific questions', desc: 'SWE, Frontend, Backend, Data Engineer, PM — each with tailored question banks.' },
  { icon: '⚡', title: 'Instant AI feedback', desc: 'Scored 1–10 with specific strengths, gaps, and what a great answer looks like.' },
  { icon: '📊', title: 'Session debriefs', desc: 'Overall hire signal, top growth area, and recommended resources after each session.' },
  { icon: '📁', title: 'Full history', desc: 'Every session saved. Review past answers and track improvement over time.' },
];

export default function Home() {
  return (
    <div className="page" style={{ paddingTop: 72 }}>

      <div style={{ textAlign: 'center', marginBottom: 64 }}>
        <div className="badge badge-purple" style={{ marginBottom: 20, fontSize: 13 }}>
          Powered by Claude AI
        </div>
        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 58px)',
          letterSpacing: '-0.03em',
          marginBottom: 20,
          background: 'linear-gradient(135deg, #f0f0f5 30%, #7c6af7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Practice interviews.<br />Get hired.
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Real interview questions, real-time AI feedback, and honest scoring — so you walk in prepared.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/setup">
            <button className="btn-primary" style={{ padding: '14px 32px', fontSize: 15 }}>
              Start a session →
            </button>
          </Link>
          <Link to="/history">
            <button className="btn-ghost" style={{ padding: '14px 24px', fontSize: 15 }}>
              View past sessions
            </button>
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 64 }}>
        {FEATURES.map(f => (
          <div key={f.title} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 22 }}>{f.icon}</span>
            <div>
              <p style={{ fontWeight: 600, marginBottom: 4, fontFamily: 'var(--font-display)' }}>{f.title}</p>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ textAlign: 'center', background: 'var(--accent-dim)', borderColor: 'rgba(124,106,247,0.2)' }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
          Ready to feel prepared?
        </p>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: 14 }}>
          Pick a role, set your level, and get your first question in under 10 seconds.
        </p>
        <Link to="/setup">
          <button className="btn-primary">Start practicing now →</button>
        </Link>
      </div>

    </div>
  );
}
