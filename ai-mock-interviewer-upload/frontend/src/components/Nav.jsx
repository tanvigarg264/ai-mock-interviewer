import { Link, useLocation } from 'react-router-dom';

export default function Nav() {
  const { pathname } = useLocation();
  const inInterview = pathname.startsWith('/interview/');

  if (inInterview) return null;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '56px',
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 700, color: '#fff', fontFamily: 'var(--font-display)',
        }}>I</span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>InterviewAI</span>
      </Link>
      <div style={{ display: 'flex', gap: 8 }}>
        <Link to="/history">
          <button className="btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }}>Past sessions</button>
        </Link>
        <Link to="/setup">
          <button className="btn-primary" style={{ padding: '7px 16px', fontSize: 13 }}>Start practice</button>
        </Link>
      </div>
    </nav>
  );
}
