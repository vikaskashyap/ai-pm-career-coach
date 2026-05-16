import type { AnalysisResult } from '@/app/api/analyse/route'
import { ProfileRadar } from './ProfileRadar'
import { InsightCards } from './InsightCards'
import { JDMatchSection } from './JDMatchSection'
import { PrepRoadmap } from './PrepRoadmap'

function scoreStyle(score: number) {
  if (score >= 7) return { color: '#047857', bg: '#ecfdf5', track: '#d1fae5', label: 'Strong' }
  if (score >= 5) return { color: '#92400e', bg: '#fffbeb', track: '#fde68a', label: 'Developing' }
  return { color: '#991b1b', bg: '#fef2f2', track: '#fecaca', label: 'Early Stage' }
}

function ScoreDonut({ score }: { score: number }) {
  const s = scoreStyle(score)
  const circ = 2 * Math.PI * 44
  const offset = circ - (score / 10) * circ
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="108" height="108" className="-rotate-90">
          <circle cx="54" cy="54" r="44" fill="none" stroke={s.track} strokeWidth="9" />
          <circle cx="54" cy="54" r="44" fill="none" stroke={s.color} strokeWidth="9"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tabular-nums" style={{ color: s.color }}>{score}</span>
          <span className="text-xs" style={{ color: '#a8a29b' }}>/10</span>
        </div>
      </div>
      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full mt-1.5"
        style={{ background: s.bg, color: s.color }}>{s.label}</span>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>{label}</p>
      {children}
    </div>
  )
}

export function AnalysisReport({ result }: { result: AnalysisResult }) {
  return (
    <div className="space-y-3">

      {/* Score + Verdict */}
      <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-6">
          <ScoreDonut score={result.overallScore} />
          <div style={{ borderLeft: '1px solid var(--border-light)' }} className="pl-6 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-faint)' }}>
              Overall Assessment
            </p>
            <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--text)' }}>{result.verdict}</p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-faint)' }}>— {result.candidateName}</p>
          </div>
        </div>
      </div>

      <InsightCards insights={result.insights} />
      <ProfileRadar dimensions={result.dimensions} />

      {result.jdMatchScore !== null && (
        <JDMatchSection score={result.jdMatchScore} matched={result.jdMatchedSkills} gaps={result.jdGaps} />
      )}

      <PrepRoadmap strategy={result.prepStrategy} />

      {/* Interview Topics */}
      <Section label="Interview Topics to Prepare">
        <div className="grid sm:grid-cols-2 gap-2">
          {result.interviewTopics.map((t, i) => (
            <div key={i} className="flex gap-3 rounded-xl px-4 py-3" style={{ background: '#faf9f7', border: '1px solid var(--border-light)' }}>
              <span className="text-xs font-bold shrink-0 mt-0.5" style={{ color: '#4338ca' }}>Q{i + 1}</span>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{t}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Resume Rewrites */}
      <Section label="Resume Rewrite Suggestions">
        <div className="space-y-2">
          {result.resumeRewrite.map((tip, i) => (
            <div key={i} className="flex gap-4 rounded-xl px-4 py-3" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
              <span className="text-xs font-bold shrink-0 mt-0.5" style={{ color: '#92400e' }}>→ {i + 1}</span>
              <p className="text-sm leading-relaxed" style={{ color: '#78350f' }}>{tip}</p>
            </div>
          ))}
        </div>
      </Section>

    </div>
  )
}
