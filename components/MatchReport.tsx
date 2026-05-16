'use client'
import type { MatchResult } from '@/app/api/match/route'

function probStyle(p: number) {
  if (p >= 65) return { color: '#047857', bg: '#ecfdf5', track: '#a7f3d0', label: 'Strong Candidate', arc: '#10b981' }
  if (p >= 40) return { color: '#92400e', bg: '#fffbeb', track: '#fde68a', label: 'Moderate Chance', arc: '#f59e0b' }
  return { color: '#991b1b', bg: '#fef2f2', track: '#fecaca', label: 'Long Shot', arc: '#ef4444' }
}

function ProbabilityMeter({ probability, verdict }: { probability: number; verdict: string }) {
  const s = probStyle(probability)
  const dashArray = (probability / 100) * 195
  return (
    <div className="flex flex-col items-center rounded-2xl p-5" style={{ background: s.bg }}>
      <div className="relative" style={{ width: 140, height: 80 }}>
        <svg width="140" height="80" viewBox="0 0 140 80">
          <path d="M12,72 A58,58 0 0,1 128,72" fill="none" stroke={s.track} strokeWidth="11" strokeLinecap="round" />
          <path d="M12,72 A58,58 0 0,1 128,72" fill="none" stroke={s.arc} strokeWidth="11"
            strokeLinecap="round" strokeDasharray={`${dashArray} 195`} />
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-center">
          <span className="text-3xl font-bold tabular-nums" style={{ color: s.color }}>{probability}%</span>
        </div>
      </div>
      <span className="text-xs font-semibold mt-2 px-3 py-1 rounded-full"
        style={{ background: s.color + '18', color: s.color }}>{verdict}</span>
    </div>
  )
}

function MatchBar({ category, weight, yourScore }: { category: string; weight: number; yourScore: number }) {
  const c = yourScore >= 70 ? '#10b981' : yourScore >= 45 ? '#f59e0b' : '#ef4444'
  const tc = yourScore >= 70 ? '#047857' : yourScore >= 45 ? '#92400e' : '#991b1b'
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="font-medium" style={{ color: 'var(--text-muted)' }}>{category}</span>
        <div className="flex items-center gap-3">
          <span style={{ color: 'var(--text-faint)' }}>Importance {weight}%</span>
          <span className="font-bold w-9 text-right tabular-nums" style={{ color: tc }}>{yourScore}%</span>
        </div>
      </div>
      <div className="relative h-1.5 rounded-full" style={{ background: '#e4e0d8' }}>
        <div className="absolute inset-y-0 left-0 rounded-full opacity-30" style={{ width: `${weight}%`, background: '#4338ca' }} />
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${yourScore}%`, background: c }} />
      </div>
    </div>
  )
}

const SEV = {
  critical: { dot: '#991b1b', bg: '#fef2f2', border: '#fecaca', badge: { bg: '#fee2e2', color: '#991b1b' } },
  moderate: { dot: '#92400e', bg: '#fffbeb', border: '#fde68a', badge: { bg: '#fef3c7', color: '#92400e' } },
  minor:    { dot: '#6b6560', bg: '#faf9f7', border: '#e4e0d8', badge: { bg: '#f5f3ef', color: '#6b6560' } },
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>{label}</p>
      {children}
    </div>
  )
}

export function MatchReport({ result }: { result: MatchResult }) {
  const applyBg = result.shouldApplyNow ? '#ecfdf5' : '#fffbeb'
  const applyBorder = result.shouldApplyNow ? '#a7f3d0' : '#fde68a'
  const applyColor = result.shouldApplyNow ? '#047857' : '#92400e'

  return (
    <div className="space-y-3">

      {/* Hero */}
      <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <p className="text-xs mb-4 font-medium" style={{ color: 'var(--text-faint)' }}>
          {result.candidateName} · {result.jobTitle} at {result.company}
        </p>
        <div className="flex flex-col sm:flex-row gap-5 items-start mb-4">
          <ProbabilityMeter probability={result.selectionProbability} verdict={result.selectionVerdict} />
          <p className="text-sm leading-relaxed flex-1 pt-1" style={{ color: 'var(--text-muted)' }}>
            {result.overallFeedback}
          </p>
        </div>
        <div className="rounded-xl px-4 py-3 flex items-start gap-3"
          style={{ background: applyBg, border: `1px solid ${applyBorder}` }}>
          <span className="shrink-0 mt-0.5 text-sm">{result.shouldApplyNow ? '🟢' : '🟡'}</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: applyColor }}>
              {result.shouldApplyNow ? 'Apply Now' : 'Not Quite Yet'}
            </p>
            <p className="text-xs leading-relaxed mt-0.5" style={{ color: applyColor + 'cc' }}>
              {result.shouldApplyNowReason}
            </p>
          </div>
        </div>
      </div>

      {/* Match Breakdown */}
      <Section label="Match Breakdown">
        <div className="space-y-4">
          {result.matchBreakdown.map((row, i) => (
            <MatchBar key={i} category={row.category} weight={row.weight} yourScore={row.yourScore} />
          ))}
        </div>
        <p className="text-xs mt-3" style={{ color: 'var(--text-faint)' }}>
          Faint bar = importance to this role · Solid bar = how well you match
        </p>
      </Section>

      {/* Strengths + Dealbreakers */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-2xl p-5 space-y-3" style={{ background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#047857' }}>Why You Could Get Selected</p>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: '#065f46' }}>
                <span className="shrink-0 font-bold">✓</span><span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl p-5 space-y-3" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#991b1b' }}>Potential Dealbreakers</p>
          {result.dealbreakers.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-faint)' }}>No critical dealbreakers found.</p>
          ) : (
            <ul className="space-y-2">
              {result.dealbreakers.map((d, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: '#7f1d1d' }}>
                  <span className="shrink-0 font-bold">✗</span><span>{d}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Gap Analysis */}
      <Section label="Gap Analysis">
        <div className="space-y-2.5">
          {result.gaps.map((g, i) => {
            const s = SEV[g.severity]
            return (
              <div key={i} className="rounded-xl p-4" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: s.dot }} />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{g.gap}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: s.badge.bg, color: s.badge.color }}>{g.severity}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>→ {g.howToFix}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      {/* Before Applying */}
      <Section label="Do This Before Applying">
        <div className="space-y-2">
          {result.beforeApplying.map((action, i) => (
            <div key={i} className="flex gap-3 rounded-xl px-4 py-3" style={{ background: '#eef2ff', border: '1px solid #c7d2fe' }}>
              <span className="text-xs font-bold shrink-0 mt-0.5" style={{ color: '#4338ca' }}>{i + 1}.</span>
              <p className="text-sm leading-relaxed" style={{ color: '#312e81' }}>{action}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Cover Letter + Interview */}
      <div className="grid sm:grid-cols-2 gap-3">
        <Section label="Cover Letter — Emphasise">
          <ul className="space-y-2">
            {result.coverLetterHints.map((h, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <span className="shrink-0" style={{ color: '#4338ca' }}>→</span><span>{h}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section label="Likely Interview Questions">
          <ul className="space-y-2">
            {result.likelyInterviewQuestions.map((q, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <span className="text-xs font-bold shrink-0 mt-0.5" style={{ color: '#0369a1' }}>Q{i + 1}</span><span>{q}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

    </div>
  )
}
