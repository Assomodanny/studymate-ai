import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { clearStudyData, getQuizHistory } from '../utils/storage'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  )
}

export default function SettingsPage() {
  const { user, updateName, changePassword, deleteAccount } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user!.fullName)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [history, setHistory] = useState(() => getQuizHistory(user!.id))

  function handleName(e: FormEvent) {
    e.preventDefault()
    try {
      updateName(name)
      toast.success('Name updated.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  async function handlePassword(e: FormEvent) {
    e.preventDefault()
    setSavingPassword(true)
    try {
      await changePassword(current, next)
      toast.success('Password changed.')
      setCurrent('')
      setNext('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSavingPassword(false)
    }
  }

  function handleClearData() {
    if (!window.confirm('Clear your stats, activity and quiz history? This cannot be undone.')) return
    clearStudyData(user!.id)
    setHistory([])
    toast.success('Study data cleared.')
  }

  function handleDelete() {
    if (!window.confirm('Delete your account and all its data? This cannot be undone.')) return
    deleteAccount()
    toast.success('Account deleted.')
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Profile & Settings</h1>

      <Card title="Profile">
        <form onSubmit={handleName} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">Full name</label>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">Email</label>
            <input className={`${inputClass} bg-slate-50 text-slate-500`} value={user!.email} disabled />
          </div>
          <button className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Save changes
          </button>
        </form>
      </Card>

      <Card title="Change password">
        <form onSubmit={handlePassword} className="space-y-4">
          <input
            className={inputClass}
            type="password"
            placeholder="Current password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <input
            className={inputClass}
            type="password"
            placeholder="New password (at least 6 characters)"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
          <button
            disabled={savingPassword || !current || !next}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {savingPassword ? 'Saving...' : 'Update password'}
          </button>
        </form>
      </Card>

      <Card title="Quiz history">
        {history.length === 0 ? (
          <p className="text-slate-500">No quizzes yet. Finished quizzes will appear here.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {history.slice(0, 10).map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{h.documentName}</p>
                  <p className="text-xs text-slate-500">
                    {h.total} {h.type === 'mcq' ? 'multiple choice' : 'theory'} · {h.difficulty} ·{' '}
                    {new Date(h.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                  {h.correct === null ? 'Self-marked' : `${h.correct}/${h.total}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Danger zone">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleClearData}
            className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear study data
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
          >
            Delete account
          </button>
        </div>
      </Card>
    </div>
  )
}