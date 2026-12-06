import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import Counter from './Counter'

interface Props {
  icon: LucideIcon
  label: string
  value: number
  color: string
}

export default function StatCard({ icon: Icon, label, value, color }: Props) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">
          <Counter to={value} />
        </p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </motion.div>
  )
}