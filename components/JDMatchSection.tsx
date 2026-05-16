function matchStyle(score: number) {
  if (score >= 70) return { color: '#047857', bg: '#ecfdf5', bar: '#10b981', label: 'Strong Match' }
  if (score >= 50) return { color: '#92400e', bg: '#fffbeb', bar: '#f59e0b', label: 'Partial Match' }
  return { color: '#991b1b', bg: '#fef2f2', bar: '#ef4444', label: 'Low Match' }
}

export function JDMatchSection({ score, matched, gaps }: { score: number; matched: string[]; gaps: string[] }) {
  const s = matchStyle(score)
  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>JD Match</p>

      <div className="flex items-center gap-5 mb-5 rounded-xl p-4" style={{ background: s.bg }}>
        <span className="text-4xl font-bold tabular-nums" style={{ color: s.color }}>{score}%</span>
        <div className="flex-1">
          <div className="h-2 rounded-full mb-1.5" style={{ background: '#e4e0d8' }}>
            <div className="h-2 rounded-full transition-all" style={{ width: `${score}%`, background: s.bar }} />
          </div>
          <p className="text-xs font-semibold" style={{ color: s.color }}>{s.label}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: '#047857' }}>
            You Have ({matched.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {matched.map(s => (
              <span key={s} className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}>{s}</span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: '#991b1b' }}>
            You Need ({gaps.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {gaps.map(g => (
              <span key={g} className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>{g}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
