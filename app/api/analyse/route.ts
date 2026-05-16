import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

export interface AnalysisResult {
  candidateName: string
  overallScore: number
  verdict: string
  dimensions: {
    technical: number
    strategic: number
    execution: number
    leadership: number
    aiKnowledge: number
  }
  insights: {
    title: string
    description: string
    sentiment: 'positive' | 'warning' | 'critical'
  }[]
  resumeStrengths: string[]
  resumeWeaknesses: string[]
  jdMatchScore: number | null
  jdMatchedSkills: string[]
  jdGaps: string[]
  prepStrategy: {
    week1: { action: string; tags: string[] }[]
    week2to4: { action: string; tags: string[] }[]
    longTerm: { action: string; tags: string[] }[]
  }
  interviewTopics: string[]
  resumeRewrite: string[]
}

const buildPrompt = (resumeText: string, jdText: string | null) => `
You are a brutally honest AI PM career coach. You know exactly what top tech companies — Google, Meta, Amazon, Microsoft, OpenAI, Anthropic, Flipkart, Meesho, Swiggy — expect from Product Managers.

RESUME:
---
${resumeText}
---

${jdText ? `JOB DESCRIPTION:\n---\n${jdText}\n---` : 'No JD provided — give general PM career improvement analysis.'}

Return ONLY valid JSON (no markdown, no text outside JSON):

{
  "candidateName": "<name from resume or 'Candidate'>",
  "overallScore": <1-10 honest score>,
  "verdict": "<1 punchy sentence — the single most important thing they must fix>",
  "dimensions": {
    "technical": <0-10 score for technical depth and eng collaboration>,
    "strategic": <0-10 score for product strategy and vision>,
    "execution": <0-10 score for shipping track record and metrics>,
    "leadership": <0-10 score for team influence and leadership>,
    "aiKnowledge": <0-10 score for AI/ML specific product knowledge>
  },
  "insights": [
    { "title": "<3-4 word headline>", "description": "<1 crisp sentence with specific evidence>", "sentiment": "positive" },
    { "title": "<3-4 word headline>", "description": "<1 crisp sentence>", "sentiment": "critical" },
    { "title": "<3-4 word headline>", "description": "<1 crisp sentence>", "sentiment": "warning" },
    { "title": "<3-4 word headline>", "description": "<1 crisp sentence>", "sentiment": "positive" }
  ],
  "resumeStrengths": ["<specific strength with evidence>", "<strength>", "<strength>"],
  "resumeWeaknesses": ["<specific weakness>", "<weakness>", "<weakness>", "<weakness>"],
  "jdMatchScore": ${jdText ? '<0-100 percentage>' : 'null'},
  "jdMatchedSkills": ${jdText ? '["<matched skill>"]' : '[]'},
  "jdGaps": ${jdText ? '["<missing requirement>"]' : '[]'},
  "prepStrategy": {
    "week1": [
      { "action": "<specific action this week>", "tags": ["<one or more of: ml-basics, ai-pm, pm-skills, interview-prep, resume, portfolio, networking>"] }
    ],
    "week2to4": [
      { "action": "<action in next month>", "tags": ["<tags>"] }
    ],
    "longTerm": [
      { "action": "<3-6 month move>", "tags": ["<tags>"] }
    ]
  },
  "interviewTopics": ["<topic/question to prepare>", "<topic>", "<topic>", "<topic>", "<topic>"],
  "resumeRewrite": ["<specific rewrite: change X to Y>", "<rewrite>", "<rewrite>", "<rewrite>"]
}

Be specific. Reference actual content from the resume. No generic advice.
`

async function extractText(file: File, buffer: Buffer): Promise<string> {
  const name = file.name.toLowerCase()
  const type = file.type

  if (name.endsWith('.pdf') || type === 'application/pdf') {
    try {
      // pdf-parse needs to be required (not imported) in Next.js App Router
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require('pdf-parse')
      const data = await pdfParse(buffer)
      return data.text ?? ''
    } catch (e) {
      console.error('PDF parse error:', e)
      throw new Error('Failed to read PDF. Try saving as a text file and uploading again.')
    }
  }

  if (
    name.endsWith('.docx') ||
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    try {
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ buffer })
      return result.value ?? ''
    } catch (e) {
      console.error('DOCX parse error:', e)
      throw new Error('Failed to read DOCX file.')
    }
  }

  return buffer.toString('utf-8')
}

function parseJSON(raw: string): AnalysisResult {
  // Strip markdown code fences if Claude wraps the JSON
  const stripped = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const jsonStart = stripped.indexOf('{')
  const jsonEnd = stripped.lastIndexOf('}')
  if (jsonStart === -1 || jsonEnd === -1) throw new Error('No JSON object found in response')
  return JSON.parse(stripped.slice(jsonStart, jsonEnd + 1))
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GROQ_API_KEY not set in .env.local' }, { status: 500 })
  }

  let file: File | null = null
  let jdText: string | null = null

  try {
    const formData = await req.formData()
    file = formData.get('resume') as File | null
    jdText = (formData.get('jd') as string | null) || null
  } catch (e) {
    return NextResponse.json({ error: 'Failed to read uploaded file.' }, { status: 400 })
  }

  if (!file) {
    return NextResponse.json({ error: 'Resume file is required' }, { status: 400 })
  }

  let resumeText = ''
  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    resumeText = await extractText(file, buffer)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'File read failed' }, { status: 400 })
  }

  if (!resumeText.trim()) {
    return NextResponse.json({ error: 'Could not extract text from resume. Try a different file format.' }, { status: 400 })
  }

  try {
    const groq = new Groq({ apiKey })
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: buildPrompt(resumeText.slice(0, 8000), jdText ? jdText.slice(0, 4000) : null) }],
      temperature: 0.3,
      max_tokens: 2048,
    })
    const raw = completion.choices[0].message.content?.trim() ?? ''
    const result = parseJSON(raw)
    return NextResponse.json(result)
  } catch (e) {
    console.error('Groq API / parse error:', e)
    const msg = e instanceof Error ? e.message : 'Unknown error'
    return NextResponse.json({ error: `Analysis failed: ${msg}` }, { status: 500 })
  }
}
