import type { QuizQuestion } from '../types'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
const PRIMARY_MODEL = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? 'gemini-4-hydrogen'
const FALLBACK_MODEL =
  (import.meta.env.VITE_GEMINI_FALLBACK_MODEL as string | undefined) ?? 'gemini-3.5-flash-lite'

// On the live site the key stays on the server; locally we call Google directly
const USE_PROXY = import.meta.env.PROD

const urlFor = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

// Keeps requests a sensible size
export const MAX_CHARS = 60000

export interface ChatTurn {
  role: 'user' | 'model'
  text: string
}

const GROUNDING =
  'Use ONLY the study material provided. Do not invent facts. ' +
  'If the material does not contain the answer, say so clearly.'

class GeminiHttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function requestModel(model: string, body: unknown): Promise<string> {
  const res = USE_PROXY
    ? await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, body }),
      })
    : await fetch(urlFor(model), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY as string },
        body: JSON.stringify(body),
      })

  if (!res.ok) {
    let detail = ''
    try {
      const errBody = await res.json()
      detail = errBody?.error?.message ?? ''
    } catch {
      // response had no JSON body
    }
    console.error('Gemini error', model, res.status, detail)
    throw new GeminiHttpError(res.status, detail)
  }

  const data = await res.json()
  if (data.promptFeedback?.blockReason) {
    throw new Error('The AI could not process this material.')
  }

  const parts: { text?: string }[] = data.candidates?.[0]?.content?.parts ?? []
  const text = parts.map((p) => p.text ?? '').join('').trim()
  if (!text) throw new Error('The AI returned an empty answer. Please try again.')
  return text
}

async function callGemini(opts: {
  system: string
  turns: ChatTurn[]
  json?: boolean
  temperature?: number
}): Promise<string> {
  if (!USE_PROXY && !API_KEY) {
    throw new Error('Gemini API key missing. Add VITE_GEMINI_API_KEY to .env.local and restart the dev server.')
  }

  const body = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: opts.turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig: {
      temperature: opts.temperature ?? 0.4,
      ...(opts.json ? { responseMimeType: 'application/json' } : {}),
    },
  }

  const models = [...new Set([PRIMARY_MODEL, FALLBACK_MODEL])]
  let lastError: unknown

  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await requestModel(model, body)
      } catch (err) {
        lastError = err
        if (!(err instanceof GeminiHttpError)) throw err

        // Server busy: wait a moment and retry, then fall back to the next model
        if (err.status === 500 || err.status === 503) {
          if (attempt < 2) await sleep(1500 * (attempt + 1))
          continue
        }

        // Model name not available: try the next model
        if (err.status === 404) break

        if (err.status === 429) {
          throw new Error('Too many requests. Please wait a minute and try again.')
        }
        throw new Error(`AI error ${err.status}: ${err.message || 'please try again.'}`)
      }
    }
  }

  if (lastError instanceof GeminiHttpError && lastError.status === 404) {
    throw new Error('No available model was found. Change VITE_GEMINI_MODEL in .env.local.')
  }
  throw new Error('The AI is very busy right now. Please try again in a minute.')
}

const clip = (text: string) => text.slice(0, MAX_CHARS)

/* ---------- Summarizer ---------- */

export type SummaryMode = 'short' | 'detailed' | 'bullets' | 'exam'

const summaryInstructions: Record<SummaryMode, string> = {
  short: 'Write a short summary in one or two paragraphs.',
  detailed: 'Write a detailed, well-organized summary with headings for each major topic.',
  bullets: 'Summarize as clear bullet points grouped under short headings.',
  exam: 'List the most important points likely to appear in an examination, with key terms in bold.',
}

export function summarize(text: string, mode: SummaryMode) {
  return callGemini({
    system: `You are a study assistant. ${GROUNDING} Reply in Markdown.`,
    turns: [{ role: 'user', text: `${summaryInstructions[mode]}\n\nStudy material:\n${clip(text)}` }],
  })
}

/* ---------- Explainer ---------- */

export function explain(text: string, history: ChatTurn[]) {
  const [first, ...rest] = history
  const intro: ChatTurn = {
    role: 'user',
    text: `Study material:\n${clip(text)}\n\nStudent question: ${first.text}`,
  }
  return callGemini({
    system:
      `You are a patient tutor. Explain in simple language with short examples. ${GROUNDING} Reply in Markdown.`,
    turns: [intro, ...rest],
  })
}

/* ---------- Quiz generator ---------- */

export interface QuizOptions {
  type: 'mcq' | 'theory'
  count: number
  difficulty: 'easy' | 'medium' | 'difficult'
}

export async function generateQuiz(text: string, opts: QuizOptions): Promise<QuizQuestion[]> {
  const shape =
    opts.type === 'mcq'
      ? '{"type":"mcq","question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"..."}'
      : '{"type":"theory","question":"...","answer":"a model answer","explanation":"..."}'

  const raw = await callGemini({
    system:
      `You write exam questions. ${GROUNDING} ` +
      `Return ONLY a JSON array of exactly ${opts.count} objects shaped like ${shape}. ` +
      'For MCQs use exactly 4 options and a zero-based answerIndex.',
    turns: [
      {
        role: 'user',
        text: `Write ${opts.count} ${opts.difficulty} ${opts.type === 'mcq' ? 'multiple-choice' : 'theory'} questions.\n\nStudy material:\n${clip(text)}`,
      },
    ],
    json: true,
    temperature: 0.6,
  })

  try {
    const cleaned = raw.replace(/^```json|^```|```$/gm, '').trim()
    const parsed = JSON.parse(cleaned) as QuizQuestion[]
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error()
    return parsed
  } catch {
    throw new Error('The AI returned questions in an unexpected format. Please try again.')
  }
}