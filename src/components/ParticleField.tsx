import { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function ParticleField({ count = 30 }: { count?: number }) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 4 + Math.random() * 10,
        duration: 8 + Math.random() * 10,
        delay: Math.random() * 8,
        drift: (Math.random() - 0.5) * 80,
      })),
    [count],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute bottom-[-20px] rounded-full bg-indigo-400/40"
          style={{ left: `${p.left}%`, width: p.size, height: p.size }}
          animate={{ y: ['0vh', '-90vh'], x: [0, p.drift], opacity: [0, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}