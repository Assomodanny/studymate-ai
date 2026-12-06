import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { FileText, Trash2, MessageCircle, ListChecks } from 'lucide-react'
import FileUpload from '../components/FileUpload'
import { useAuth } from '../hooks/useAuth'
import { useDocument } from '../context/DocumentContext'
import { formatSize, processDocument } from '../services/documentService'
import { recordActivity } from '../utils/storage'
import { summarize } from '../services/geminiService'

const PREVIEW_CHARS = 3000

export default function UploadPage() {
  const { user } = useAuth()
  const { document, setDocument } = useDocument()
  const [loading, setLoading] = useState(false)

  async function handleFile(file: File) {
    setLoading(true)
    try {
      const doc = await processDocument(file)
      setDocument(doc)
      recordActivity(user!.id, 'upload', doc.name)
      toast.success('Document ready.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upload study material</h1>
        <p className="mt-1 text-slate-500">
          We read the text from your file first, so the AI tools can work with it.
        </p>
      </div>

      {!document && <FileUpload onFile={handleFile} loading={loading} />}

      {document && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* File details */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <FileText size={24} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{document.name}</p>
                <p className="text-sm text-slate-500">
                  {document.kind.toUpperCase()} · {formatSize(document.size)} ·{' '}
                  {document.wordCount.toLocaleString()} words
                </p>
              </div>
            </div>
            <button
              onClick={() => setDocument(null)}
              className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 size={18} /> Remove
            </button>
          </div>

          {/* Text preview */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-3 text-sm font-semibold text-slate-700">
              Extracted text preview
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap p-5 font-sans text-sm leading-relaxed text-slate-600">
              {document.text.slice(0, PREVIEW_CHARS)}
              {document.text.length > PREVIEW_CHARS && '\n\n... (preview shortened)'}
            </pre>
          </div>
        <button
  onClick={async () => {
    try {
      const out = await summarize(document.text, 'short')
      alert(out)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed')
    }
  }}
  className="rounded-lg bg-slate-900 px-4 py-2 text-white"
>
  Test AI (temporary)
</button>
          {/* Next steps */}
          <div className="grid gap-3 sm:grid-cols-3">
            <Link to="/dashboard/summarizer" className="rounded-xl bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700">
              Summarize
            </Link>
            <Link to="/dashboard/explainer" className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
              <MessageCircle size={18} /> Explain
            </Link>
            <Link to="/dashboard/quiz" className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
              <ListChecks size={18} /> Generate quiz
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  )
}