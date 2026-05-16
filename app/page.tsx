'use client'
import { useState, useRef } from 'react'
import { AnalysisReport } from '@/components/AnalysisReport'
import { MatchReport } from '@/components/MatchReport'
import type { AnalysisResult } from '@/app/api/analyse/route'
import type { MatchResult } from '@/app/api/match/route'

type Tab = 'analyse' | 'match'

function FileDropZone({ file, onFile }: { file: File | null; onFile: (f: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) onFile(f) }}
      className="cursor-pointer rounded-xl border-2 border-dashed transition-all p-8 text-center"
      style={{
        borderColor: dragging ? '#4338ca' : file ? '#047857' : '#d4d0c8',
        background: dragging ? '#eef2ff' : file ? '#ecfdf5' : '#faf9f7',
      }}
    >
      <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f) }} />
      <div className="text-2xl mb-2">{file ? '✓' : '↑'}</div>
      <p className="text-sm font-medium" style={{ color: file ? '#047857' : '#6b6560' }}>
        {file ? file.name : 'Drop resume or click to upload'}
      </p>
      <p className="text-xs mt-1" style={{ color: '#a8a29b' }}>PDF · DOCX · TXT</p>
    </div>
  )
}

export default function Home() {
  const [tab, setTab] = useState<Tab>('analyse')
  const [resume, setResume] = useState<File | null>(null)
  const [analyseResult, setAnalyseResult] = useState<AnalysisResult | null>(null)
  const [analyseLoading, setAnalyseLoading] = useState(false)
  const [analyseError, setAnalyseError] = useState<string | null>(null)
  const [matchResume, setMatchResume] = useState<File | null>(null)
  const [matchJd, setMatchJd] = useState('')
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null)
  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState<string | null>(null)

  const handleAnalyse = async () => {
    if (!resume) return
    setAnalyseLoading(true); setAnalyseError(null); setAnalyseResult(null)
    const fd = new FormData(); fd.append('resume', resume)
    try {
      const res = await fetch('/api/analyse', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Analysis failed')
      setAnalyseResult(data)
    } catch (e) { setAnalyseError(e instanceof Error ? e.message : 'Something went wrong') }
    finally { setAnalyseLoading(false) }
  }

  const handleMatch = async () => {
    if (!matchResume || !matchJd.trim()) return
    setMatchLoading(true); setMatchError(null); setMatchResult(null)
    const fd = new FormData(); fd.append('resume', matchResume); fd.append('jd', matchJd.trim())
    try {
      const res = await fetch('/api/match', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Match failed')
      setMatchResult(data)
    } catch (e) { setMatchError(e instanceof Error ? e.message : 'Something went wrong') }
    finally { setMatchLoading(false) }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>

      {/* Premium Header */}
      <header style={{ background: '#0d0c1d', borderBottom: '1px solid #1e1b3a' }} className="sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, #6d28d9 0%, #4338ca 100%)' }}>P</div>
            <div>
              <span className="text-white text-sm font-semibold tracking-tight">PM Career Coach</span>
              <span className="hidden sm:inline text-xs ml-2" style={{ color: '#6b6b8a' }}>by AI</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ background: '#1e1b3a', color: '#a5b4fc', border: '1px solid #2d2b50' }}>
              For Senior PMs
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Hero — only on input screens */}
        {!analyseResult && !matchResult && (
          <div className="mb-8 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3" style={{ color: 'var(--text)' }}>
              Know exactly where you stand.
            </h1>
            <p className="text-base leading-relaxed max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
              Upload your resume for an honest AI assessment — or check your fit against a specific role at Google, Meta, OpenAI and beyond.
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {(['analyse', 'match'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={tab === t
                ? { background: '#0d0c1d', color: '#ffffff' }
                : { color: 'var(--text-muted)', background: 'transparent' }
              }>
              {t === 'analyse' ? 'Resume Analysis' : 'Job Match'}
            </button>
          ))}
        </div>

        {/* ANALYSE TAB */}
        {tab === 'analyse' && !analyseResult && (
          <div className="space-y-4">
            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>
                Upload Resume
              </p>
              <FileDropZone file={resume} onFile={setResume} />
            </div>
            {analyseError && (
              <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'var(--red-light)', color: 'var(--red)', border: '1px solid #fecaca' }}>
                {analyseError}
              </div>
            )}
            <button onClick={handleAnalyse} disabled={!resume || analyseLoading}
              className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: '#0d0c1d', color: '#ffffff' }}>
              {analyseLoading ? 'Analysing…' : 'Analyse Resume →'}
            </button>
            <p className="text-center text-xs" style={{ color: 'var(--text-faint)' }}>Takes 15–20 seconds · Powered by Llama 3.3 70B</p>
          </div>
        )}

        {tab === 'analyse' && analyseResult && (
          <div>
            <AnalysisReport result={analyseResult} />
            <button onClick={() => { setAnalyseResult(null); setResume(null) }}
              className="mt-6 w-full py-3 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'var(--surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              ← Analyse another resume
            </button>
          </div>
        )}

        {/* MATCH TAB */}
        {tab === 'match' && !matchResult && (
          <div className="space-y-4">
            <div className="rounded-xl px-4 py-3 text-sm leading-relaxed" style={{ background: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }}>
              Paste the full JD — the more detail you give, the more precise the match score and gap analysis.
            </div>
            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>
                Your Resume <span style={{ color: '#991b1b' }}>*</span>
              </p>
              <FileDropZone file={matchResume} onFile={setMatchResume} />
            </div>
            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-faint)' }}>
                Job Description <span style={{ color: '#991b1b' }}>*</span>
              </p>
              <textarea value={matchJd} onChange={e => setMatchJd(e.target.value)} rows={8}
                placeholder="Paste the full job description…"
                className="w-full text-sm resize-none focus:outline-none rounded-xl px-4 py-3"
                style={{ background: '#faf9f7', color: 'var(--text)', border: '1px solid var(--border)', lineHeight: '1.6' }} />
            </div>
            {matchError && (
              <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'var(--red-light)', color: 'var(--red)', border: '1px solid #fecaca' }}>
                {matchError}
              </div>
            )}
            <button onClick={handleMatch} disabled={!matchResume || !matchJd.trim() || matchLoading}
              className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: '#0d0c1d', color: '#ffffff' }}>
              {matchLoading ? 'Analysing Match…' : 'Check Job Match →'}
            </button>
            <p className="text-center text-xs" style={{ color: 'var(--text-faint)' }}>Takes 15–20 seconds · Powered by Llama 3.3 70B</p>
          </div>
        )}

        {tab === 'match' && matchResult && (
          <div>
            <MatchReport result={matchResult} />
            <button onClick={() => { setMatchResult(null); setMatchResume(null); setMatchJd('') }}
              className="mt-6 w-full py-3 rounded-xl text-sm font-medium"
              style={{ background: 'var(--surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              ← Check another job
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
