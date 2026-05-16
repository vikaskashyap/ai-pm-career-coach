import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

export interface MatchResult {
  candidateName: string
  jobTitle: string
  company: string
  selectionProbability: number
  selectionVerdict: string
  overallFeedback: string
  matchBreakdown: {
    category: string
    weight: number
    yourScore: number
  }[]
  strengths: string[]
  dealbreakers: string[]
  gaps: {
    gap: string
    severity: 'critical' | 'moderate' | 'minor'
    howToFix: string
  }[]
  shouldApplyNow: boolean
  shouldApplyNowReason: string
  beforeApplying: string[]
  coverLetterHints: string[]
  likelyInterviewQuestions: string[]
}

const buildMatchPrompt = (resumeText: string, jdText: string) => `
You are a brutally honest hiring manager and career coach combined. You have seen thousands of PM applications at Google, Meta, Amazon, OpenAI, Anthropic, Flipkart, and similar companies.

Analyse this resume against the job description and give an honest assessment of the candidate's chances.

RESUME:
---
${resumeText}
---

JOB DESCRIPTION:
---
${jdText}
---

Return ONLY valid JSON (no markdown, no text outside JSON):

{
  "candidateName": "<name from resume or 'Candidate'>",
  "jobTitle": "<job title from JD>",
  "company": "<company from JD or 'the company'>",
  "selectionProbability": <0-100 realistic chance of getting selected for interview>,
  "selectionVerdict": "<one of: Strong Candidate | Competitive | Moderate Chance | Long Shot | Not Ready Yet>",
  "overallFeedback": "<2-3 honest sentences — as if you are telling a friend the truth about their chances>",
  "matchBreakdown": [
    { "category": "Technical Skills", "weight": <0-100 how important this is for the role>, "yourScore": <0-100 how well they match> },
    { "category": "Domain Experience", "weight": <0-100>, "yourScore": <0-100> },
    { "category": "Leadership & Scope", "weight": <0-100>, "yourScore": <0-100> },
    { "category": "AI / ML Knowledge", "weight": <0-100>, "yourScore": <0-100> },
    { "category": "Education & Pedigree", "weight": <0-100>, "yourScore": <0-100> }
  ],
  "strengths": [
    "<specific reason this resume is competitive for this role>",
    "<strength>",
    "<strength>"
  ],
  "dealbreakers": [
    "<something that could get them rejected immediately at screening>",
    "<dealbreaker if any>"
  ],
  "gaps": [
    { "gap": "<specific requirement from JD missing from resume>", "severity": "critical", "howToFix": "<concrete 1-sentence fix>" },
    { "gap": "<gap>", "severity": "moderate", "howToFix": "<fix>" },
    { "gap": "<gap>", "severity": "minor", "howToFix": "<fix>" }
  ],
  "shouldApplyNow": <true or false>,
  "shouldApplyNowReason": "<1 sentence — why apply now or why wait>",
  "beforeApplying": [
    "<specific thing to add/fix before hitting submit>",
    "<action>",
    "<action>"
  ],
  "coverLetterHints": [
    "<what to specifically emphasise in the cover letter for this role>",
    "<hint>",
    "<hint>"
  ],
  "likelyInterviewQuestions": [
    "<question specific to this JD they must prepare for>",
    "<question>",
    "<question>",
    "<question>"
  ]
}

Be specific to both the resume AND the JD. No generic advice.
`

async function extractText(file: File, buffer: Buffer): Promise<string> {
  const name = file.name.toLowerCase()
  const type = file.type

  if (name.endsWith('.pdf') || type === 'application/pdf') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse')
    const data = await pdfParse(buffer)
    return data.text ?? ''
  }

  if (
    name.endsWith('.docx') ||
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    return result.value ?? ''
  }

  return buffer.toString('utf-8')
}

function parseJSON(raw: string): MatchResult {
  const stripped = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const jsonStart = stripped.indexOf('{')
  const jsonEnd = stripped.lastIndexOf('}')
  if (jsonStart === -1 || jsonEnd === -1) throw new Error('No JSON in response')
  return JSON.parse(stripped.slice(jsonStart, jsonEnd + 1))
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GROQ_API_KEY not set in .env.local' }, { status: 500 })
  }

  let file: File | null = null
  let jdText = ''

  try {
    const formData = await req.formData()
    file = formData.get('resume') as File | null
    jdText = (formData.get('jd') as string | null) ?? ''
  } catch {
    return NextResponse.json({ error: 'Failed to read form data.' }, { status: 400 })
  }

  if (!file) return NextResponse.json({ error: 'Resume is required' }, { status: 400 })
  if (!jdText.trim()) return NextResponse.json({ error: 'Job description is required for match analysis' }, { status: 400 })

  let resumeText = ''
  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    resumeText = await extractText(file, buffer)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'File read failed' }, { status: 400 })
  }

  if (!resumeText.trim()) {
    return NextResponse.json({ error: 'Could not extract text from resume.' }, { status: 400 })
  }

  try {
    const groq = new Groq({ apiKey })
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: buildMatchPrompt(resumeText.slice(0, 8000), jdText.slice(0, 4000)) }],
      temperature: 0.3,
      max_tokens: 2048,
    })
    const raw = completion.choices[0].message.content?.trim() ?? ''
    const result = parseJSON(raw)
    return NextResponse.json(result)
  } catch (e) {
    console.error('Match analysis error:', e)
    const msg = e instanceof Error ? e.message : 'Unknown error'
    return NextResponse.json({ error: `Analysis failed: ${msg}` }, { status: 500 })
  }
}
