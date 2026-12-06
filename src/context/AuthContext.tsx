import { createContext, useState, type ReactNode } from 'react'
import type { User } from '../types'
import {
  clearSession,
  clearStudyData,
  getSession,
  getUsers,
  hashPassword,
  saveSession,
  saveUsers,
  updateSession,
} from '../utils/storage'

interface AuthContextValue {
  user: User | null
  signup: (fullName: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => void
  updateName: (fullName: string) => void
  changePassword: (current: string, next: string) => Promise<void>
  deleteAccount: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getSession())

  async function signup(fullName: string, email: string, password: string) {
    const users = getUsers()
    const normalized = email.trim().toLowerCase()

    if (users.some((u) => u.email === normalized)) {
      throw new Error('An account with this email already exists.')
    }

    const newUser = {
      id: crypto.randomUUID(),
      fullName: fullName.trim(),
      email: normalized,
      passwordHash: await hashPassword(password),
    }

    saveUsers([...users, newUser])

    const { passwordHash: _unused, ...safeUser } = newUser
    void _unused
    saveSession(safeUser, true)
    setUser(safeUser)
  }

  async function login(email: string, password: string, remember: boolean) {
    const normalized = email.trim().toLowerCase()
    const found = getUsers().find((u) => u.email === normalized)
    const hash = await hashPassword(password)

    if (!found || found.passwordHash !== hash) {
      throw new Error('Incorrect email or password.')
    }

    const { passwordHash: _unused, ...safeUser } = found
    void _unused
    saveSession(safeUser, remember)
    setUser(safeUser)
  }

  function logout() {
    clearSession()
    setUser(null)
  }

  function updateName(fullName: string) {
    if (!user) return
    const name = fullName.trim()
    if (name.length < 2) throw new Error('Please enter your full name.')

    saveUsers(getUsers().map((u) => (u.id === user.id ? { ...u, fullName: name } : u)))
    const updated = { ...user, fullName: name }
    updateSession(updated)
    setUser(updated)
  }

  async function changePassword(current: string, next: string) {
    if (!user) return
    if (next.length < 6) throw new Error('New password must be at least 6 characters.')

    const users = getUsers()
    const found = users.find((u) => u.id === user.id)
    if (!found || found.passwordHash !== (await hashPassword(current))) {
      throw new Error('Your current password is incorrect.')
    }

    const newHash = await hashPassword(next)
    saveUsers(users.map((u) => (u.id === user.id ? { ...u, passwordHash: newHash } : u)))
  }

  function deleteAccount() {
    if (!user) return
    saveUsers(getUsers().filter((u) => u.id !== user.id))
    clearStudyData(user.id)
    clearSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, signup, login, logout, updateName, changePassword, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  )
}