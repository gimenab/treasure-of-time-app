import { useEffect } from 'react'
import { copy } from './copy.js'

// A dialog over the screen: closes with Escape, with the X, or by tapping outside it.
export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-20 flex items-center justify-center bg-ink/40 px-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-card p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-accent text-xl">{title}</h2>
          <button onClick={onClose} aria-label={copy.home.close} className="-mr-1 -mt-1 px-2 py-1 text-xl leading-none text-muted">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
