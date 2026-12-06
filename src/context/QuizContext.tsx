import { createContext, useContext, useState, type ReactNode } from 'react'
import type { QuizQuestion, QuizSession, QuizSettings } from '../types'

const KEY = 'studymate_quiz_session'

interface QuizContextValue {
  session: QuizSession | null
  startSession: (documentName: string, settings: QuizSettings, questions: QuizQuestion[]) => void
  setAnswer: (index: number, value: number | string) => void
  finishSession: () => void
  retakeSession: () => void
  clearSession: () => void
}

const QuizContext = createContext<QuizContextValue | null>(null)

function load(): QuizSession | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as QuizSession) : null
  } catch {
    return null
  }
}

export function QuizProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<QuizSession | null>(load)

  function persist(next: QuizSession | null) {
    setSession(next)
    try {
      if (next) sessionStorage.setItem(KEY, JSON.stringify(next))
      else sessionStorage.removeItem(KEY)
    } catch {
      // Storage full: the quiz still works in memory
    }
  }

  function startSession(documentName: string, settings: QuizSettings, questions: QuizQuestion[]) {
    persist({
      documentName,
      settings,
      questions,
      answers: questions.map(() => null),
      finished: false,
    })
  }

  function setAnswer(index: number, value: number | string) {
    if (!session) return
    persist({
      ...session,
      answers: session.answers.map((a, i) => (i === index ? value : a)),
    })
  }

  function finishSession() {
    if (session) persist({ ...session, finished: true })
  }

  function retakeSession() {
    if (session) {
      persist({ ...session, answers: session.questions.map(() => null), finished: false })
    }
  }

  function clearSession() {
    persist(null)
  }

  return (
    <QuizContext.Provider
      value={{ session, startSession, setAnswer, finishSession, retakeSession, clearSession }}
    >
      {children}
    </QuizContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuiz() {
  const ctx = useContext(QuizContext)
  if (!ctx) throw new Error('useQuiz must be used inside <QuizProvider>')
  return ctx
}