import { NavLink } from 'react-router-dom'
import {
  BookOpen,
  LayoutDashboard,
  Upload,
  FileText,
  MessageCircle,
  ListChecks,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/upload', label: 'Upload', icon: Upload },
  { to: '/dashboard/summarizer', label: 'Summarizer', icon: FileText },
  { to: '/dashboard/explainer', label: 'Explainer', icon: MessageCircle },
  { to: '/dashboard/quiz', label: 'Quiz', icon: ListChecks },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
]

interface Props {
  open: boolean
  onClose: () => void
  onLogout: () => void
}

export default function Sidebar({ open, onClose, onLogout }: Props) {
  return (
    <>
      {/* Mobile overlay */}
      {open && <div onClick={onClose} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <BookOpen size={24} /> StudyMate AI
          </div>
          <button onClick={onClose} className="lg:hidden" aria-label="Close menu">
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={20} /> {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={onLogout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut size={20} /> Log out
        </button>
      </aside>
    </>
  )
}