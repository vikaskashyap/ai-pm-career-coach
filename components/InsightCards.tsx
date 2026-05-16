interface Insight {
  title: string
  description: string
  sentiment: 'positive' | 'warning' | 'critical'
}

const STYLE = {
  positive: { border: '#047857', bg: '#ecfdf5', title: '#065f46', desc: '#047857' },
  warning:  { border: '#92400e', bg: '#fffbeb', title: '#78350f', desc: '#92400e' },
  critical: { border: '#991b1b', bg: '#fef2f2', title: '#7f1d1d', desc: '#991b1b' },
}

const DOT = { positive: '●', warning: '◆', critical: '■' }

export function InsightCards({ insights }: { insights: Insight[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-faint)' }}>Key Insights</p>
      <div className="grid grid-cols-2 gap-2.5">
        {insights.map((insight, i) => {
          const s = STYLE[insight.sentiment]
          return (
            <div key={i} className="rounded-xl p-4"
              style={{ background: s.bg, borderLeft: `3px solid ${s.border}`, border: `1px solid ${s.border}22` }}>
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-xs" style={{ color: s.border }}>{DOT[insight.sentiment]}</span>
                <p className="text-sm font-semibold leading-tight" style={{ color: s.title }}>{insight.title}</p>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: s.desc }}>{insight.description}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
