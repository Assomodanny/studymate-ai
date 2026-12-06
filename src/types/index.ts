export interface User {
  id: string
  fullName: string
  email: string
}

export interface StoredUser extends User {
  passwordHash: string
}

export type ActivityType = 'upload' | 'summary' | 'explain' | 'quiz'

export interface Activity {
  id: string
  type: ActivityType
  label: string
  createdAt: string
}

export interface Stats {
  documents: number
  summaries: number
  quizzes: number
}

export interface StudyDocument {
  name: string
  kind: 'pdf' | 'docx'
  size: number
  text: string
  wordCount: number
}

export interface QuizQuestion {
  type: 'mcq' | 'theory'
  question: string
  options?: string[]
  answerIndex?: number
  answer?: string
  explanation: string
}

export interface QuizSettings {
  type: 'mcq' | 'theory'
  count: number
  difficulty: 'easy' | 'medium' | 'difficult'
  feedback: 'each' | 'end'
}

export interface QuizSession {
  documentName: string
  settings: QuizSettings
  questions: QuizQuestion[]
  answers: (number | string | null)[]
  finished: boolean
}

export interface QuizAttempt {
  id: string
  documentName: string
  type: 'mcq' | 'theory'
  difficulty: 'easy' | 'medium' | 'difficult'
  total: number
  correct: number | null // null for theory quizzes, which are self-marked
  createdAt: string
}