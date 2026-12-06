import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Copy, FileText, Loader2, Sparkles } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import MarkdownView from '../components/MarkdownView'
import NoDocument from '../components/NoDocument'
import { useAuth } from '../hooks/useAuth'
import { useDocument } from '../context/DocumentContext'
import { summarize, type SummaryMode } from '../services/geminiService'
import { recordActivity } from '../utils/storage'

const modes: { id: SummaryMode; label: string; hint: string }[] = [
  { id: 'short', label: 'Short summary', hint: 'A quick overview' },
  { id: 'detailed', label: 'Detailed summary', hint: 'Organized by topic' },
  { id: 'bullets', label: 'Bullet points', hint: 'Easy to scan' },
  { id: 'exam', label: 'Exam points', hint: 'What to revise first' },
]

export default function SummarizerPage() {
  const { user } = useAuth()
  const { document } = useDocument()
  const [mode, setMode] = useState<SummaryMode>('short')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  if (!document) return <NoDocument tool="Summarizer" />

  async function handleGenerate() {
    setLoading(true)
    setResult('')
    try {
      const text = await summarize(document!.text, mode)
      setResult(text)
      const label = modes.find((m) => m.id === mode)!.label
      recordActivity(user!.id, 'summary', `${document!.name} (${label})`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result)
      toast.success('Copied to clipboard.')
    } catch {
      toast.error('Could not copy. Select the text and copy it manually.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Summarizer</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <FileText size={16} /> {document.name}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              mode === m.id
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }`}
          >
            <p className="font-semibold text-slate-900">{m.label}</p>
            <p className="text-sm text-slate-500">{m.hint}</p>
          </button>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
        {loading ? 'Summarizing...' : 'Generate summary'}
      </button>

      {loading && <LoadingSpinner label="Reading your material and writing the summary..." />}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Your summary</h2>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <Copy size={16} /> Copy
            </button>
          </div>
          <MarkdownView>{result}</MarkdownView>
        </motion.div>
      )}
    </div>
  )
}