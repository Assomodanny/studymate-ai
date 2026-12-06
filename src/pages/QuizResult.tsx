import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, LayoutDashboard, Plus, RotateCcw, XCircle } from 'lucide-react'
import MarkdownView from '../components/MarkdownView'
import { useQuiz } from '../context/QuizContext'

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function message(pct: number) {
  if (pct >= 80) return 'Excellent work!'
  if (pct >= 60) return 'Good job. Keep practising.'
  if (pct >= 40) return "You're getting there."
  return 'Review the material and try again.'
}

export default function QuizResult() {
  const { session, retakeSession, clearSession } = useQuiz()
  const navigate = useNavigate()
  // For theory questions the student marks their own answer
  const [marks, setMarks] = useState<Record<number, boolean>>({})

  if (!session) return <Navigate to="/dashboard/quiz" replace />
  if (!session.finished) return <Navigate to="/dashboard/quiz/take" replace />

  const { questions, answers, settings, documentName } = session

  const isCorrect = (i: number) => {
    const q = questions[i]
    if (q.type === 'mcq') return answers[i] === q.answerIndex
    return marks[i] === true
  }

  const total = questions.length
  const correct = questions.filter((_, i) => isCorrect(i)).length
  const wrong = total - correct
  const skipped = answers.filter((a) => a === null || a === '').length
  const pct = Math.round((correct / total) * 100)

  const ringColor =
    pct >= 70 ? 'stroke-emerald-500' : pct >= 50 ? 'stroke-amber-500' : 'stroke-red-500'

  function handleRetake() {
    retakeSession()
    navigate('/dashboard/quiz/take')
  }

  function handleNew() {
    clearSession()
    navigate('/dashboard/quiz')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Score */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-8 text-center"
      >
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="10" className="stroke-slate-100" />
            <motion.circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className={ringColor}
              strokeDasharray={CIRCUMFERENCE}
              initial={{ strokeDashoffset: CIRCUMFERENCE }}
              animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - pct / 100) }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold text-slate-900">{pct}%</span>
            <span className="text-sm text-slate-500">{correct}/{total}</span>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">{message(pct)}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {documentName} · {settings.difficulty} · {settings.type === 'mcq' ? 'multiple choice' : 'theory'}
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{total}</p>
          <p className="text-sm text-slate-500">Total questions</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <p className="text-3xl font-bold text-emerald-700">{correct}</p>
          <p className="text-sm text-emerald-700">Correct</p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
          <p className="text-3xl font-bold text-red-600">{wrong}</p>
          <p className="text-sm text-red-600">
            Wrong{skipped > 0 ? ` (${skipped} skipped)` : ''}
          </p>
        </div>
      </div>

      {settings.type === 'theory' && (
        <p className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
          Theory answers can't be marked automatically. Compare each answer below with the model
          answer and mark yourself honestly. Your score updates as you go.
        </p>
      )}

      {/* Review */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Corrections and explanations</h2>

        {questions.map((q, i) => {
          const answer = answers[i]
          const ok = isCorrect(i)

          return (
            <div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-slate-900">
                  {i + 1}. {q.question}
                </p>
                {q.type === 'mcq' &&
                  (ok ? (
                    <CheckCircle2 className="shrink-0 text-emerald-600" size={24} />
                  ) : (
                    <XCircle className="shrink-0 text-red-500" size={24} />
                  ))}
              </div>

              {q.type === 'mcq' && q.options ? (
                <div className="space-y-1 text-sm">
                  <p className={ok ? 'text-emerald-700' : 'text-red-600'}>
                    Your answer:{' '}
                    {typeof answer === 'number'
                      ? `${String.fromCharCode(65 + answer)}. ${q.options[answer]}`
                      : 'Skipped'}
                  </p>
                  {!ok && q.answerIndex !== undefined && (
                    <p className="text-emerald-700">
                      Correct answer: {String.fromCharCode(65 + q.answerIndex)}. {q.options[q.answerIndex]}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="mb-1 font-semibold text-slate-700">Your answer</p>
                    <p className="whitespace-pre-wrap text-slate-600">
                      {typeof answer === 'string' && answer.trim() ? answer : 'No answer written'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3">
                    <p className="mb-1 font-semibold text-emerald-800">Model answer</p>
                    <MarkdownView>{q.answer ?? ''}</MarkdownView>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setMarks((m) => ({ ...m, [i]: true }))}
                      className={`rounded-lg border px-4 py-2 font-medium ${
                        marks[i] === true
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      I got it right
                    </button>
                    <button
                      onClick={() => setMarks((m) => ({ ...m, [i]: false }))}
                      className={`rounded-lg border px-4 py-2 font-medium ${
                        marks[i] === false
                          ? 'border-red-500 bg-red-500 text-white'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      I missed it
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="mb-1 text-sm font-semibold text-slate-700">Explanation</p>
                <MarkdownView>{q.explanation}</MarkdownView>
              </div>
            </div>
          )
        })}
      </section>

      {/* Actions */}
      <div className="flex flex-col gap-3 pb-6 sm:flex-row">
        <button
          onClick={handleRetake}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          <RotateCcw size={18} /> Retake this quiz
        </button>
        <button
          onClick={handleNew}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Plus size={18} /> New quiz
        </button>
        <Link
          to="/dashboard"
          className="flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold text-slate-600 hover:bg-slate-100"
        >
          <LayoutDashboard size={18} /> Dashboard
        </Link>
      </div>
    </div>
  )
}