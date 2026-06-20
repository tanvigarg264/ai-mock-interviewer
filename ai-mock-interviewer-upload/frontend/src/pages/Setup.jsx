import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoles, createSession } from '../lib/api.js';

const LEVELS = ['Intern', 'Junior', 'Mid-level', 'Senior', 'Staff / Principal'];
const ROLE_ICONS = {
  'software-engineer': '💻',
  'frontend-engineer': '🎨',
  'backend-engineer': '⚙️',
  'data-engineer': '📊',
  'product-manager': '🗂️',
};

export default function Setup() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState({});
  const [selected, setSelected] = useState({ role: '', level: 'Mid-level', focus: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRoles().then(setRoles);
  }, []);

  const focuses = selected.role ? (roles[selected.role]?.focuses || []) : [];

  async function handleStart() {
    if (!selected.role || !selected.level || !selected.focus) return;
    setLoading(true);
    const { sessionId } = await createSession(selected.role, selected.level, selected.focus);
    navigate(`/interview/${sessionId}`);
  }

  const ready = selected.role && selected.level && selected.focus;

  return (
    <div className="page" style={{ maxWidth: 620 }}>
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>Set up your session</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Choose what you want to practice and your experience level.</p>
      </div>

      {/* Role */}
      <section style={{ marginBottom: 32 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Role</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
          {Object.entries(roles).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setSelected(s => ({ ...s, role: key, focus: '' }))}
              style={{
                background: selected.role === key ? 'var(--accent-dim)' : 'var(--bg-card)',
                border: `1px solid ${selected.role === key ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)',
                padding: '14px 16px',
                textAlign: 'left',
                color: selected.role === key ? 'var(--text)' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', gap: 10,
                fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 20 }}>{ROLE_ICONS[key]}</span>
              {val.label}
            </button>
          ))}
        </div>
      </section>

      {/* Level */}
      <section style={{ marginBottom: 32 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Experience level</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {LEVELS.map(l => (
            <button
              key={l}
              onClick={() => setSelected(s => ({ ...s, level: l }))}
              style={{
                background: selected.level === l ? 'var(--accent-dim)' : 'var(--bg-card)',
                border: `1px solid ${selected.level === l ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 20,
                padding: '8px 18px',
                color: selected.level === l ? 'var(--accent)' : 'var(--text-muted)',
                fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </section>

      {/* Focus */}
      {selected.role && (
        <section style={{ marginBottom: 40 }} className="fade-in">
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Focus area</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {focuses.map(f => (
              <button
                key={f}
                onClick={() => setSelected(s => ({ ...s, focus: f }))}
                style={{
                  background: selected.focus === f ? 'var(--green-dim)' : 'var(--bg-card)',
                  border: `1px solid ${selected.focus === f ? 'var(--green)' : 'var(--border)'}`,
                  borderRadius: 20,
                  padding: '8px 18px',
                  color: selected.focus === f ? 'var(--green)' : 'var(--text-muted)',
                  fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </section>
      )}

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          className="btn-primary"
          onClick={handleStart}
          disabled={!ready || loading}
          style={{ padding: '13px 32px', fontSize: 15 }}
        >
          {loading ? 'Starting...' : 'Begin interview →'}
        </button>
        {!ready && (
          <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>Select role, level, and focus to continue</p>
        )}
      </div>
    </div>
  );
}
