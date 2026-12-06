import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FileText, Loader2, Sparkles } from 'lucide-react'
import NoDocument from '../components/NoDocument'
import { useDocument } from '../context/DocumentContext'
import { useQuiz } from '../context/QuizContext'
import { generateQuiz } from '../services/geminiService'
import type { QuizSettings } from '../types'

function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
        active
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
          : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
      }`}
    >
      {children}
    </button>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-slate-700">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

export default function QuizGenerator() {
  const { document } = useDocument()
  const { startSession } = useQuiz()
  const navigate = useNavigate()
  const [settings, setSettings] = useState<QuizSettings>({
    type: 'mcq',
    count: 5,
    difficulty: 'medium',
    feedback: 'each',
  })
  const [loading, setLoading] = useState(false)

  if (!document) return <NoDocument tool="Quiz Generator" />

  const set = <K extends keyof QuizSettings>(key: K, value: QuizSettings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }))

  async function handleGenerate() {
    setLoading(true)
    try {
      const questions = await generateQuiz(document!.text, {
        type: settings.type,
        count: settings.count,
        difficulty: settings.difficulty,
      })

      // Drop any malformed MCQs so the quiz never breaks mid-way
      const valid =
        settings.type === 'mcq'
          ? questions.filter(
              (q) =>
                Array.isArray(q.options) &&
                q.options.length >= 2 &&
                typeof q.answerIndex === 'number' &&
                q.answerIndex >= 0 &&
                q.answerIndex < q.options.length,
            )
          : questions

      if (valid.length === 0) throw new Error('No usable questions were generated. Please try again.')

      startSession(document!.name, settings, valid)
      navigate('/dashboard/quiz/take')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Quiz Generator</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <FileText size={16} /> {document.name}
        </p>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <Section title="Question type">
          <Choice active={settings.type === 'mcq'} onClick={() => set('type', 'mcq')}>Multiple choice</Choice>
          <Choice active={settings.type === 'theory'} onClick={() => set('type', 'theory')}>Theory</Choice>
        </Section>

        <Section title="Number of questions">
          {[5, 10, 15, 20].map((n) => (
            <Choice key={n} active={settings.count === n} onClick={() => set('count', n)}>{n}</Choice>
          ))}
        </Section>

        <Section title="Difficulty">
          <Choice active={settings.difficulty === 'easy'} onClick={() => set('difficulty', 'easy')}>Easy</Choice>
          <Choice active={settings.difficulty === 'medium'} onClick={() => set('difficulty', 'medium')}>Medium</Choice>
          <Choice active={settings.difficulty === 'difficult'} onClick={() => set('difficulty', 'difficult')}>Difficult</Choice>
        </Section>

        <Section title="Show answers">
          <Choice active={settings.feedback === 'each'} onClick={() => set('feedback', 'each')}>After each question</Choice>
          <Choice active={settings.feedback === 'end'} onClick={() => set('feedback', 'end')}>At the end</Choice>
        </Section>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
        {loading ? 'Writing your questions...' : 'Generate quiz'}
      </button>
    </div>
  )
}