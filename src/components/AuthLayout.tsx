import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import FloatingShapes from './FloatingShapes'

interface Props {
  title: string
  subtitle: string
  children: ReactNode
}

export default function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden animated-gradient px-4 py-10">
      <FloatingShapes />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-xl"
      >
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-indigo-600">
          <BookOpen size={24} /> StudyMate AI
        </Link>
        <h1 className="text-center text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 mb-6 text-center text-sm text-slate-500">{subtitle}</p>
        {children}
      </motion.div>
    </div>
  )
}