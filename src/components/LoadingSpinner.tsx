import { Loader2 } from 'lucide-react'

export default function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <Loader2 className="animate-spin text-indigo-600" size={36} />
      <p>{label}</p>
    </div>
  )
}