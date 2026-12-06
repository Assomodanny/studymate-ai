import { useEffect, useRef, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { FileText, Loader2, Send } from 'lucide-react'
import MarkdownView from '../components/MarkdownView'
import NoDocument from '../components/NoDocument'
import { useAuth } from '../hooks/useAuth'
import { useDocument } from '../context/DocumentContext'
import { explain, type ChatTurn } from '../services/geminiService'
import { recordActivity } from '../utils/storage'

const suggestions = [
  'Explain the main idea in simple words',
  'What are the key terms I should know?',
  'Give me an example',
]

export default function ExplainerPage() {
  const { user } = useAuth()
  const { document } = useDocument()
  const [messages, setMessages] = useState<ChatTurn[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  if (!document) return <NoDocument tool="Explainer" />

  async function send(question: string) {
    const text = question.trim()
    if (!text || loading) return

    const history: ChatTurn[] = [...messages, { role: 'user', text }]
    setMessages(history)
    setInput('')
    setLoading(true)

    try {
      const answer = await explain(document!.text, history)
      setMessages([...history, { role: 'model', text: answer }])
      if (messages.length === 0) recordActivity(user!.id, 'explain', document!.name)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
      setMessages(messages) // remove the unanswered question so the student can retry
      setInput(text)
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    send(input)
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-3xl flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">AI Explainer</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <FileText size={16} /> {document.name}
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4">
        {messages.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-slate-500">Ask anything about your document, or try one of these:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100'
              }`}
            >
              {m.role === 'user' ? <p>{m.text}</p> : <MarkdownView>{m.text}</MarkdownView>}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="animate-spin" size={18} /> Thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your material..."
          className="flex-1 rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          disabled={loading || !input.trim()}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send size={18} /> Send
        </button>
      </form>
    </div>
  )
}