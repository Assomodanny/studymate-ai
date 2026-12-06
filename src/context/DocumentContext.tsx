import { createContext, useContext, useState, type ReactNode } from 'react'
import type { StudyDocument } from '../types'

const KEY = 'studymate_current_document'

interface DocumentContextValue {
  document: StudyDocument | null
  setDocument: (doc: StudyDocument | null) => void
}

const DocumentContext = createContext<DocumentContextValue | null>(null)

function load(): StudyDocument | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as StudyDocument) : null
  } catch {
    return null
  }
}

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [document, setDocumentState] = useState<StudyDocument | null>(load)

  function setDocument(doc: StudyDocument | null) {
    setDocumentState(doc)
    try {
      if (doc) sessionStorage.setItem(KEY, JSON.stringify(doc))
      else sessionStorage.removeItem(KEY)
    } catch {
      // Storage full: the document still works in memory for this session
    }
  }

  return (
    <DocumentContext.Provider value={{ document, setDocument }}>
      {children}
    </DocumentContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDocument() {
  const ctx = useContext(DocumentContext)
  if (!ctx) throw new Error('useDocument must be used inside <DocumentProvider>')
  return ctx
}