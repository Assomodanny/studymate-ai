import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'

export default function NoDocument({ tool }: { tool: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <FileQuestion className="text-indigo-600" size={40} />
      <h1 className="mt-4 text-xl font-bold text-slate-900">No document yet</h1>
      <p className="mt-2 text-slate-500">Upload a PDF or Word file first, then come back to use the {tool}.</p>
      <Link
        to="/dashboard/upload"
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
      >
        Upload a document
      </Link>
    </div>
  )
}