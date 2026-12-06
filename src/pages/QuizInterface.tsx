import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react'
import MarkdownView from '../components/MarkdownView'
import { useAuth } from '../hooks/useAuth'
import { useQuiz } from '../context/QuizContext'
import { recordActivity, saveQuizAttempt } from '../utils/storage'

export default function QuizInterface() {
  const { user } = useAuth()
  const { session, setAnswer, finishSession } = useQuiz()
  const navigate = useNavigate()
  const [current, setCurrent] = useState(0)
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})

  if (!session) return <Navigate to="/dashboard/quiz" replace />

  const { questions, answers, settings } = session
  const q = questions[current]
  const answer = answers[current]
  const isLast = current === questions.length - 1
  const showNow = settings.feedback === 'each' && revealed[current]
  const answeredCount = answers.filter((a) => a !== null && a !== '').length

  function reveal() {
    setRevealed((r) => ({ ...r, [current]: true }))
  }

  function pickOption(index: number) {
    if (showNow) return
    setAnswer(current, index)
    if (settings.feedback === 'each') reveal()
  }

    function handleFinish() {
    if (!session!.finished) {
      const correct =
        settings.type === 'mcq'
          ? questions.filter((q, i) => answers[i] === q.answerIndex).length
          : null

      recordActivity(user!.id, 'quiz', `${session!.documentName} (${questions.length} questions)`)
      saveQuizAttempt(user!.id, {
        documentName: session!.documentName,
        type: settings.type,
        difficulty: settings.difficulty,
        total: questions.length,
        correct,
      })
      finishSession()
    }
    navigate('/dashboard/quiz/results')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Progress */}
      <div>
        <div className="mb-2 flex justify-between text-sm text-slate-500">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{answeredCount} answered</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            className="h-full bg-indigo-600"
            animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={current}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h1 className="text-lg font-semibold leading-relaxed text-slate-900">{q.question}</h1>

        {q.type === 'mcq' && q.options ? (
          <div className="space-y-3">
            {q.options.map((option, i) => {
              const chosen = answer === i
              const correct = i === q.answerIndex
              let style = 'border-slate-200 bg-white hover:border-indigo-300'
              if (showNow && correct) style = 'border-emerald-500 bg-emerald-50'
              else if (showNow && chosen) style = 'border-red-400 bg-red-50'
              else if (chosen) style = 'border-indigo-500 bg-indigo-50'

              return (
                <button
                  key={i}
                  onClick={() => pickOption(i)}
                  disabled={showNow}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${style}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1 text-slate-800">{option}</span>
                  {showNow && correct && <CheckCircle2 className="text-emerald-600" size={22} />}
                  {showNow && chosen && !correct && <XCircle className="text-red-500" size={22} />}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={6}
              value={typeof answer === 'string' ? answer : ''}
              onChange={(e) => setAnswer(current, e.target.value)}
              disabled={showNow}
              placeholder="Write your answer here..."
              className="w-full rounded-xl border border-slate-300 p-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
            />
            {settings.feedback === 'each' && !showNow && (
              <button
                onClick={reveal}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Check answer
              </button>
            )}
          </div>
        )}

        {/* Feedback */}
        {showNow && (
          <div className="rounded-xl bg-slate-50 p-4">
            {q.type === 'theory' && q.answer && (
              <div className="mb-3">
                <p className="mb-1 text-sm font-semibold text-slate-900">Model answer</p>
                <MarkdownView>{q.answer}</MarkdownView>
              </div>
            )}
            <p className="mb-1 text-sm font-semibold text-slate-900">Explanation</p>
            <MarkdownView>{q.explanation}</MarkdownView>
          </div>
        )}
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrent((c) => c - 1)}
          disabled={current === 0}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ArrowLeft size={18} /> Previous
        </button>

        {isLast ? (
          <button
            onClick={handleFinish}
            className="rounded-lg bg-emerald-600 px-6 py-2.5 font-semibold text-white hover:bg-emerald-700"
          >
            Finish quiz
          </button>
        ) : (
          <button
            onClick={() => setCurrent((c) => c + 1)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            Next <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  )
}