type Resource = { title: string; url: string; type: 'youtube' | 'course' | 'article' | 'blog' | 'community' }
type ResourceMap = Record<string, Resource[]>

const RESOURCES: ResourceMap = {
  'ml-basics': [
    { title: 'Practical Deep Learning — fast.ai', url: 'https://course.fast.ai', type: 'course' },
    { title: 'ML Crash Course — Google', url: 'https://developers.google.com/machine-learning/crash-course', type: 'course' },
    { title: 'AI for Everyone — Andrew Ng', url: 'https://www.coursera.org/learn/ai-for-everyone', type: 'course' },
    { title: 'LLMs for Product Managers', url: 'https://www.youtube.com/results?search_query=LLM+explained+product+managers', type: 'youtube' },
  ],
  'ai-pm': [
    { title: "Lenny's Newsletter — AI in Product", url: 'https://www.lennysnewsletter.com/t/ai', type: 'blog' },
    { title: 'Reforge: AI for Product Managers', url: 'https://www.reforge.com/programs/ai-for-product-managers', type: 'course' },
    { title: 'AI PM Handbook — Pragmatic Institute', url: 'https://www.pragmaticinstitute.com/resources/articles/product/the-ai-pm/', type: 'article' },
    { title: 'What does an AI PM do?', url: 'https://www.youtube.com/results?search_query=AI+product+manager+day+in+life', type: 'youtube' },
  ],
  'pm-skills': [
    { title: "Lenny's Podcast", url: 'https://www.youtube.com/@LennysPodcast', type: 'youtube' },
    { title: 'Exponent PM Interview Prep', url: 'https://www.youtube.com/@ExponentIM', type: 'youtube' },
    { title: 'Shreyas Doshi on Product Thinking', url: 'https://www.linkedin.com/in/shreyasdoshi/', type: 'blog' },
  ],
  'interview-prep': [
    { title: 'PM Interview Crash Course — Exponent', url: 'https://www.youtube.com/results?search_query=PM+interview+crash+course+exponent', type: 'youtube' },
    { title: 'AI PM Interview Questions 2024', url: 'https://www.youtube.com/results?search_query=AI+product+manager+interview+questions+2024', type: 'youtube' },
    { title: 'FAANG PM Interview Guide', url: 'https://www.google.com/search?q=FAANG+PM+interview+preparation+guide', type: 'article' },
  ],
  'resume': [
    { title: "PM Resume Guide — Lenny's", url: 'https://www.lennysnewsletter.com/p/how-to-get-a-job-in-product-management', type: 'article' },
    { title: 'How to Write PM Resume Metrics', url: 'https://www.youtube.com/results?search_query=product+manager+resume+metrics+tips', type: 'youtube' },
  ],
  'portfolio': [
    { title: 'Build an AI PM Portfolio', url: 'https://www.google.com/search?q=AI+product+manager+portfolio+projects+2024', type: 'article' },
    { title: 'PM Case Study Template', url: 'https://www.google.com/search?q=product+manager+case+study+template+portfolio', type: 'article' },
  ],
  'networking': [
    { title: "Lenny's Community", url: 'https://www.lennysnewsletter.com/community', type: 'community' },
    { title: 'Mind the Product Community', url: 'https://www.mindtheproduct.com/product-management-slack-community/', type: 'community' },
  ],
}

const TYPE_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  youtube:   { label: 'Video',     color: '#991b1b', bg: '#fef2f2' },
  course:    { label: 'Course',    color: '#1e40af', bg: '#eff6ff' },
  article:   { label: 'Article',   color: '#374151', bg: '#f9fafb' },
  blog:      { label: 'Blog',      color: '#4338ca', bg: '#eef2ff' },
  community: { label: 'Community', color: '#047857', bg: '#ecfdf5' },
}

function getResources(tags: string[]): Resource[] {
  const seen = new Set<string>()
  const out: Resource[] = []
  for (const tag of tags) {
    for (const r of RESOURCES[tag] ?? []) {
      if (!seen.has(r.url) && out.length < 3) { seen.add(r.url); out.push(r) }
    }
  }
  return out
}

function ActionItem({ action, tags, index }: { action: string; tags: string[]; index: number }) {
  const resources = getResources(tags)
  return (
    <div className="rounded-xl p-4" style={{ background: '#faf9f7', border: '1px solid var(--border-light)' }}>
      <div className="flex gap-3 mb-3">
        <span className="text-xs font-bold shrink-0 mt-0.5" style={{ color: '#4338ca' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{action}</p>
      </div>
      {resources.length > 0 && (
        <div className="pl-6 space-y-1.5">
          {resources.map(r => {
            const b = TYPE_BADGE[r.type] ?? TYPE_BADGE.article
            return (
              <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 group">
                <span className="text-xs px-1.5 py-0.5 rounded font-medium shrink-0"
                  style={{ background: b.bg, color: b.color }}>{b.label}</span>
                <span className="text-xs truncate transition-colors group-hover:underline"
                  style={{ color: 'var(--text-faint)' }}>{r.title}</span>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}

const PHASES = [
  { key: 'week1' as const,    label: 'This Week',    color: '#4338ca', dotBg: '#eef2ff' },
  { key: 'week2to4' as const, label: 'Next 30 Days', color: '#0369a1', dotBg: '#f0f9ff' },
  { key: 'longTerm' as const, label: '3–6 Months',   color: '#6b6560', dotBg: '#faf9f7' },
]

export function PrepRoadmap({ strategy }: {
  strategy: {
    week1: { action: string; tags: string[] }[]
    week2to4: { action: string; tags: string[] }[]
    longTerm: { action: string; tags: string[] }[]
  }
}) {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-5" style={{ color: 'var(--text-faint)' }}>
        Preparation Roadmap
      </p>
      <div className="space-y-6">
        {PHASES.map(phase => (
          <div key={phase.key}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: phase.dotBg, color: phase.color }}>
                {phase.label}
              </span>
            </div>
            <div className="space-y-2 pl-1 border-l-2" style={{ borderColor: phase.dotBg }}>
              {strategy[phase.key].map((item, i) => (
                <ActionItem key={i} action={item.action} tags={item.tags} index={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
