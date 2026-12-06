import { useDropzone } from 'react-dropzone'
import { UploadCloud, Loader2 } from 'lucide-react'

interface Props {
  onFile: (file: File) => void
  loading: boolean
}

export default function FileUpload({ onFile, loading }: Props) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    disabled: loading,
    onDrop: (accepted) => {
      if (accepted[0]) onFile(accepted[0])
    },
  })

  return (
    <div
      {...getRootProps()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
        isDragActive
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50'
      } ${loading ? 'cursor-wait opacity-70' : ''}`}
    >
      <input {...getInputProps()} accept=".pdf,.docx" />
      {loading ? (
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      ) : (
        <UploadCloud className="text-indigo-600" size={40} />
      )}
      <p className="mt-4 font-semibold text-slate-800">
        {loading ? 'Reading your document...' : 'Drag and drop your file here'}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {loading ? 'This can take a few seconds for long files.' : 'or click to browse. PDF or Word (.docx), up to 10 MB.'}
      </p>
    </div>
  )
}