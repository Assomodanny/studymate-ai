import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center animated-gradient">
      <motion.div
        animate={{ rotate: [0, 12, -12, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Compass className="text-indigo-600" size={64} />
      </motion.div>
      <h1 className="mt-6 text-4xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-slate-600">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
      >
        Back to home
      </Link>
    </div>
  )
}