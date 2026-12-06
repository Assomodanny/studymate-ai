import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (form.fullName.trim().length < 2) return toast.error('Please enter your full name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error('Please enter a valid email.')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return toast.error('Passwords do not match.')

    setLoading(true)
    try {
      await signup(form.fullName, form.email, form.password)
      toast.success('Account created. Welcome!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start studying smarter today">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className={inputClass} placeholder="Full name" value={form.fullName} onChange={update('fullName')} />
        <input className={inputClass} type="email" placeholder="Email" value={form.email} onChange={update('email')} />
        <input className={inputClass} type="password" placeholder="Password" value={form.password} onChange={update('password')} />
        <input className={inputClass} type="password" placeholder="Confirm password" value={form.confirm} onChange={update('confirm')} />

        <button
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}