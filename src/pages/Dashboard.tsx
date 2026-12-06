import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Upload,
  FileText,
  MessageCircle,
  ListChecks,
  Files,
  ClipboardCheck,
  Inbox,
} from 'lucide-react'
import StatCard from '../components/StatCard'
import { useAuth } from '../hooks/useAuth'
import { getActivities, getStats } from '../utils/storage'
import type { ActivityType } from '../types'

const tools = [
  { to: '/dashboard/summarizer', icon: FileText, title: 'Summarize', text: 'Shorten long materials into notes.' },
  { to: '/dashboard/explainer', icon: MessageCircle, title: 'Explain', text: 'Understand hard topics simply.' },
  { to: '/dashboard/quiz', icon: ListChecks, title: 'Generate Quiz', text: 'Test yourself on your materials.' },
]

const activityStyle: Record<ActivityType, string> = {
  upload: 'bg-sky-100 text-sky-700',
  summary: 'bg-indigo-100 text-indigo-700',
  explain: 'bg-purple-100 text-purple-700',
  quiz: 'bg-emerald-100 text-emerald-700',
}

function timeAgo(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} day(s) ago`
}

export default function Dashboard() {
  const { user } = useAuth()
  const stats = getStats(user!.id)
  const activities = getActivities(user!.id).slice(0, 5)
  const firstName = user!.fullName.split(' ')[0]

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Welcome back, {firstName} 👋</h1>
          <p className="mt-1 text-indigo-100">Upload a material and pick a tool to get started.</p>
        </div>
        <Link
          to="/dashboard/upload"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          <Upload size={20} /> Upload study material
        </Link>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Files} label="Documents uploaded" value={stats.documents} color="bg-sky-100 text-sky-600" />
        <StatCard icon={FileText} label="Summaries generated" value={stats.summaries} color="bg-indigo-100 text-indigo-600" />
        <StatCard icon={ClipboardCheck} label="Quizzes attempted" value={stats.quizzes} color="bg-emerald-100 text-emerald-600" />
      </div>

      {/* Quick access */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Quick access</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {tools.map(({ to, icon: Icon, title, text }) => (
            <Link key={to} to={to}>
              <motion.div
                whileHover={{ y: -6, scale: 1.02 }}
                className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg"
              >
                <Icon className="text-indigo-600" size={28} />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-500">{text}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent activity</h2>
        <div className="rounded-2xl border border-slate-200 bg-white">
          {activities.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-slate-500">
              <Inbox size={32} />
              <p>No activity yet. Upload a document to begin.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${activityStyle[a.type]}`}>
                      {a.type}
                    </span>
                    <span className="text-sm text-slate-700">{a.label}</span>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}