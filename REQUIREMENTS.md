# PM Resume & JD Analyser

## What We're Building

An internal web tool for Product Managers to upload their resume, optionally paste a job description, and receive an AI-powered analysis covering resume quality, JD match score, skill gaps and a personalised preparation strategy.

---

## Primary Users

- **Aspiring PMs** — evaluating readiness before applying
- **Practising PMs** — targeting a specific role and wanting to close gaps
- **AI PM switchers** — PMs moving from general PM roles into AI/ML product roles at FAANG, OpenAI, Anthropic etc.

---

## Core Features

1. **Resume Upload** — drag-and-drop or click to upload PDF or TXT
2. **JD Input** — optional paste of full job description text
3. **AI Analysis** — powered by Claude (Anthropic API), returns structured JSON
4. **Results Dashboard** — visual display of scores, gaps and recommendations

---

## Core Outputs

| Output | Description |
|---|---|
| Overall Resume Score | 1–10 honest rating of resume quality |
| Verdict | Single most important thing to fix |
| Strengths | What's working — with evidence from the resume |
| Weaknesses | What's holding the candidate back |
| JD Match Score | 0–100% match against the pasted JD (only when JD provided) |
| Matched Skills | Skills from resume that match JD requirements |
| JD Gaps | Requirements in JD missing from resume |
| Prep Strategy | Week 1 / Month 1 / 3–6 months action plan |
| Interview Topics | Key topics and questions to prepare for the role |
| Resume Rewrite Tips | Specific bullet-level suggestions to improve the resume |

---

## Data Sources & APIs

| Source | Purpose |
|---|---|
| Anthropic Claude API (claude-opus-4-7) | Resume and JD analysis |
| pdf-parse (npm) | Extract text from uploaded PDF resumes |
| User-provided PDF/TXT | Resume content |
| User-pasted text | Job description |

---

## UI

- Dark dashboard: `slate-900` background, `slate-800` cards
- Single-page app — upload form → results on same page
- Resume upload: drag-and-drop zone with file name confirmation
- JD: optional textarea (clearly labelled)
- Results: score rings, card sections per output type, colour-coded (green/amber/red)
- "Analyse another resume" button to reset

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **AI:** Anthropic SDK (`@anthropic-ai/sdk`)
- **PDF parsing:** `pdf-parse`
- **Runtime:** Node.js (server-side API route for analysis)

---

## V1 Scope

- [x] Resume upload (PDF + TXT)
- [x] Optional JD paste
- [x] Claude-powered analysis via `/api/analyse`
- [x] Results: score, verdict, strengths, weaknesses
- [x] JD match score + matched skills + gaps (when JD provided)
- [x] 3-phase prep strategy (Week 1 / Month 1 / 3–6 months)
- [x] Interview topics
- [x] Resume rewrite suggestions
- [ ] Save/export report as PDF
- [ ] History of past analyses (local storage)
- [ ] Side-by-side resume editor

---

## Environment Variables

```
ANTHROPIC_API_KEY=sk-ant-...   # Required — get from console.anthropic.com
```

---

## Success Metrics

- User uploads resume and gets analysis in < 30 seconds
- Analysis references specific content from the resume (not generic advice)
- JD match score correlates with user's own intuition about fit
- User walks away with 3 concrete actions they can take immediately
