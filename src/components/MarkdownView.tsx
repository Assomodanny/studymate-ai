import ReactMarkdown from 'react-markdown'

export default function MarkdownView({ children }: { children: string }) {
  return (
    <div className="space-y-3 text-slate-700">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="mt-4 text-2xl font-bold text-slate-900">{children}</h1>,
          h2: ({ children }) => <h2 className="mt-4 text-xl font-bold text-slate-900">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-3 text-lg font-semibold text-slate-900">{children}</h3>,
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}