import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Upload,
  Sparkles,
  GraduationCap,
  FileText,
  MessageCircle,
  ListChecks,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FloatingShapes from '../components/FloatingShapes'
import ParticleField from '../components/ParticleField'
import RotatingWord from '../components/RotatingWord'
import TiltImage from '../components/TiltImage'
import ScrollProgress from '../components/ScrollProgress'
import Counter from '../components/Counter'
import heroImage from '../assets/hero.png'

const steps = [
  { icon: Upload, title: 'Upload', text: 'Add your PDF or Word study material.' },
  { icon: Sparkles, title: 'Choose a tool', text: 'Summarize, explain, or generate a quiz.' },
  { icon: GraduationCap, title: 'Learn', text: 'Get clear results and test yourself.' },
]

const features = [
  {
    icon: FileText,
    title: 'AI Summarizer',
    text: 'Turn long materials into short, organized notes with the major points.',
  },
  {
    icon: MessageCircle,
    title: 'AI Explainer',
    text: 'Get difficult topics and terms explained in simple language.',
  },
  {
    icon: ListChecks,
    title: 'AI Quiz Generator',
    text: 'Practise with questions generated from your own materials.',
  },
]

const benefits = [
  'Save hours of reading before exams',
  'Understand hard concepts faster',
  'Practise with questions based on your own notes',
  'Works on your phone, tablet, or laptop',
]

const stats = [
  { to: 10000, suffix: '+', label: 'Pages summarized' },
  { to: 2500, suffix: '+', label: 'Quizzes taken' },
  { to: 95, suffix: '%', label: 'Students feel more prepared' },
]

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <ScrollProgress />
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden animated-gradient">
        <FloatingShapes />
        <ParticleField count={25} />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-2 md:py-28">
          <div className="text-center md:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl"
            >
              Turn your notes into <br />
              <RotatingWord />
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-6 text-lg text-slate-600"
            >
              Study Smarter, Understand Better, Pass with Confidence. Upload your study
              materials and let AI summarize them, explain difficult topics, and quiz you
              before the exam.
            </motion.p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link
                to="/signup"
                className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                Start for free
              </Link>
              <a
                href="#how-it-works"
                className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Image with floating badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative mx-auto w-full max-w-md"
          >
            <TiltImage src={heroImage} alt="Student studying with StudyMate AI" />

            <motion.div
              className="absolute -left-4 top-8 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-lg"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <FileText size={18} className="text-indigo-600" /> Summary ready
            </motion.div>

            <motion.div
              className="absolute -right-4 bottom-10 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-lg"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ListChecks size={18} className="text-purple-600" /> Quiz: 9/10
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats strip (placeholder numbers: replace with real data later) */}
      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 text-center sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="bg-gradient-to-r from-indigo-300 to-pink-300 bg-clip-text text-4xl font-extrabold text-transparent">
                <Counter to={s.to} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-slate-300">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20">
        <motion.h2 {...fadeUp} className="text-center text-3xl font-bold">
          How it works
        </motion.h2>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              {...fadeUp}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <motion.div
                whileHover={{ rotate: 8, scale: 1.1 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600"
              >
                <Icon size={26} />
              </motion.div>
              <h3 className="mt-4 text-lg font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <motion.h2 {...fadeUp} className="text-center text-3xl font-bold">
            Three tools, one platform
          </motion.h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <motion.div
                  whileHover={{ y: -8, scale: 1.03 }}
                  className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl"
                >
                  <Icon className="text-indigo-600" size={28} />
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-slate-600">{text}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-4xl px-4 py-20">
        <motion.h2 {...fadeUp} className="text-center text-3xl font-bold">
          Why students love it
        </motion.h2>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {benefits.map((b, i) => (
            <motion.li
              key={b}
              {...fadeUp}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-slate-200 p-4 text-slate-700"
            >
              ✓ {b}
            </motion.li>
          ))}
        </ul>
      </section>

      {/* Call to action */}
      <section className="relative overflow-hidden bg-indigo-600 py-16 text-center text-white">
        <FloatingShapes />
        <div className="relative">
          <h2 className="text-3xl font-bold">Ready to prepare smarter?</h2>
          <p className="mt-2 text-indigo-100">
            Create your free account in under a minute.
          </p>
          <Link
            to="/signup"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Get started
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}