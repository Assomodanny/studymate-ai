import type { Activity, ActivityType, QuizAttempt, Stats, StoredUser, User } from '../types'

const USERS_KEY = 'studymate_users'
const SESSION_KEY = 'studymate_session'

function read<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/* ---------- Users and session ---------- */

export const getUsers = () => read<StoredUser[]>(localStorage, USERS_KEY, [])

export const saveUsers = (users: StoredUser[]) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

export function saveSession(user: User, remember: boolean) {
  clearSession()
  const target = remember ? localStorage : sessionStorage
  target.setItem(SESSION_KEY, JSON.stringify(user))
}

// Updates the session in whichever storage currently holds it
export function updateSession(user: User) {
  if (localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else if (sessionStorage.getItem(SESSION_KEY)) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  }
}

export const getSession = (): User | null =>
  read<User | null>(localStorage, SESSION_KEY, null) ??
  read<User | null>(sessionStorage, SESSION_KEY, null)

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

export async function hashPassword(password: string) {
  const data = new TextEncoder().encode(password)
  const buffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/* ---------- Stats and activity ---------- */

const statsKey = (userId: string) => `studymate_stats_${userId}`
const activityKey = (userId: string) => `studymate_activity_${userId}`
const historyKey = (userId: string) => `studymate_history_${userId}`

export const getStats = (userId: string) =>
  read<Stats>(localStorage, statsKey(userId), { documents: 0, summaries: 0, quizzes: 0 })

export const getActivities = (userId: string) =>
  read<Activity[]>(localStorage, activityKey(userId), [])

export function recordActivity(userId: string, type: ActivityType, label: string) {
  const stats = getStats(userId)
  if (type === 'upload') stats.documents += 1
  if (type === 'summary') stats.summaries += 1
  if (type === 'quiz') stats.quizzes += 1
  localStorage.setItem(statsKey(userId), JSON.stringify(stats))

  const activity: Activity = {
    id: crypto.randomUUID(),
    type,
    label,
    createdAt: new Date().toISOString(),
  }
  const next = [activity, ...getActivities(userId)].slice(0, 20)
  localStorage.setItem(activityKey(userId), JSON.stringify(next))
}

/* ---------- Quiz history ---------- */

export const getQuizHistory = (userId: string) =>
  read<QuizAttempt[]>(localStorage, historyKey(userId), [])

export function saveQuizAttempt(
  userId: string,
  attempt: Omit<QuizAttempt, 'id' | 'createdAt'>,
) {
  const entry: QuizAttempt = {
    ...attempt,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  const next = [entry, ...getQuizHistory(userId)].slice(0, 30)
  localStorage.setItem(historyKey(userId), JSON.stringify(next))
}

/* ---------- Clearing data ---------- */

export function clearStudyData(userId: string) {
  localStorage.removeItem(statsKey(userId))
  localStorage.removeItem(activityKey(userId))
  localStorage.removeItem(historyKey(userId))
}