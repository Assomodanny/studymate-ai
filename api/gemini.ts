import type { VercelRequest, VercelResponse } from '@vercel/node'

const ALLOWED_MODELS = new Set(
  (process.env.ALLOWED_MODELS ?? 'gemini-4-hydrogen,gemini-3.5-flash-lite')
    .split(',')
    .map((m) => m.trim()),
)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method not allowed' } })
  }

  const key = process.env.GEMINI_API_KEY
  if (!key) {
    return res.status(500).json({ error: { message: 'The server key is not configured.' } })
  }

  const { model, body } = req.body ?? {}
  if (typeof model !== 'string' || !ALLOWED_MODELS.has(model) || typeof body !== 'object' || body === null) {
    return res.status(400).json({ error: { message: 'Invalid request.' } })
  }

  // Refuse unusually large requests
  if (JSON.stringify(body).length > 250_000) {
    return res.status(413).json({ error: { message: 'Request too large.' } })
  }

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    },
  )

  const text = await upstream.text()
  res.status(upstream.status).setHeader('Content-Type', 'application/json').send(text)
}

