import mammoth from 'mammoth/mammoth.browser'
import { extractPdfText } from './pdfService'
import type { StudyDocument } from '../types'

export const MAX_SIZE_MB = 10

export function detectKind(file: File): 'pdf' | 'docx' | null {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf'
  if (name.endsWith('.docx')) return 'docx'
  return null
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

export async function processDocument(file: File): Promise<StudyDocument> {
  const kind = detectKind(file)
  if (!kind) {
    throw new Error('Unsupported file. Please upload a PDF or a Word (.docx) file.')
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    throw new Error(`File is too large. The limit is ${MAX_SIZE_MB} MB.`)
  }

  let raw = ''
  try {
    raw = kind === 'pdf' ? await extractPdfText(file) : await extractDocxText(file)
  } catch {
    throw new Error('We could not read this file. It may be corrupted or password-protected.')
  }

  const text = raw.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()

  if (text.length < 20) {
    throw new Error(
      'No readable text found. If this is a scanned PDF (a photo of pages), it cannot be read yet.',
    )
  }

  return {
    name: file.name,
    kind,
    size: file.size,
    text,
    wordCount: text.split(/\s+/).length,
  }
}