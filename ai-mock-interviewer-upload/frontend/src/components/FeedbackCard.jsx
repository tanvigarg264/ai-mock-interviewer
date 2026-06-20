export default function FeedbackCard({ feedback, answer }) {
  const scoreColor = feedback.score >= 8 ? 'var(--green)' : feedback.score >= 6 ? 'var(--amber)' : 'var(--red)';
  const scoreBg = feedback.score >= 8 ? 'var(--green-dim)' : feedback.score >= 6 ? 'var(--amber-dim)' : 'var(--red-dim)';
  const verdictClass = feedback.verdict === 'Strong' ? 'badge-green' : feedback.verdict === 'Good' ? 'badge-purple' : feedback.verdict === 'Needs Work' ? 'badge-amber' : 'badge-red';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Score row */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: scoreBg, border: `2px solid ${scoreColor}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: scoreColor }}>
            {feedback.score}
          </span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>AI feedback</span>
            <span className={`badge ${verdictClass}`}>{feedback.verdict}</span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1,2,3,4,5,6,7,8,9,10].map(i => (
              <div key={i} style={{
                height: 4, flex: 1, borderRadius: 2,
                background: i <= feedback.score ? scoreColor : 'var(--bg-elevated)',
                transition: 'background 0.3s',
              }} />
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Strengths */}
        <div className="card" style={{ borderColor: 'rgba(52,211,154,0.2)' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
            ✓ Strengths
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {feedback.strengths?.map((s, i) => (
              <li key={i} style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, display: 'flex', gap: 8 }}>
                <span style={{ color: 'var(--green)', flexShrink: 0 }}>→</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="card" style={{ borderColor: 'rgba(245,166,35,0.2)' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
            ↑ To improve
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {feedback.improvements?.map((s, i) => (
              <li key={i} style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, display: 'flex', gap: 8 }}>
                <span style={{ color: 'var(--amber)', flexShrink: 0 }}>→</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Ideal answer */}
      <div className="card" style={{ background: 'var(--accent-dim)', borderColor: 'rgba(124,106,247,0.2)' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          💡 What a great answer includes
        </p>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{feedback.ideal_answer_hint}</p>
      </div>

      {/* Follow-up */}
      {feedback.follow_up && (
        <div className="card" style={{ background: 'var(--bg-elevated)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>💬</span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Follow-up question</p>
            <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6, fontStyle: 'italic' }}>"{feedback.follow_up}"</p>
          </div>
        </div>
      )}

    </div>
  );
}
