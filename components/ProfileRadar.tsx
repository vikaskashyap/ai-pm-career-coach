'use client'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

interface Dimensions {
  technical: number
  strategic: number
  execution: number
  leadership: number
  aiKnowledge: number
}

const LABELS: Record<keyof Dimensions, string> = {
  technical: 'Technical',
  strategic: 'Strategic',
  execution: 'Execution',
  leadership: 'Leadership',
  aiKnowledge: 'AI Knowledge',
}

function dimStyle(v: number) {
  if (v >= 7) return { color: '#047857', bg: '#ecfdf5' }
  if (v >= 5) return { color: '#92400e', bg: '#fffbeb' }
  return { color: '#991b1b', bg: '#fef2f2' }
}

export function ProfileRadar({ dimensions }: { dimensions: Dimensions }) {
  const data = (Object.keys(dimensions) as (keyof Dimensions)[]).map(key => ({
    subject: LABELS[key],
    score: dimensions[key],
    fullMark: 10,
  }))

  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>
        Profile Dimensions
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <RadarChart data={data}>
          <PolarGrid stroke="#e4e0d8" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#a8a29b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#fff', border: '1px solid #e4e0d8', borderRadius: 10, fontSize: 12 }}
            labelStyle={{ color: '#0a0908', fontWeight: 600 }}
            formatter={(v) => [`${v}/10`, 'Score']}
          />
          <Radar dataKey="score" stroke="#4338ca" fill="#4338ca" fillOpacity={0.1} strokeWidth={1.5} />
        </RadarChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-5 gap-1.5 mt-3">
        {(Object.keys(dimensions) as (keyof Dimensions)[]).map(key => {
          const v = dimensions[key]
          const s = dimStyle(v)
          return (
            <div key={key} className="text-center rounded-lg py-2" style={{ background: s.bg }}>
              <p className="text-base font-bold tabular-nums" style={{ color: s.color }}>{v}</p>
              <p className="text-xs leading-tight mt-0.5" style={{ color: '#a8a29b' }}>{LABELS[key]}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
