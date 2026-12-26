import { useEffect, useRef, useState } from 'react'

// A small (i) that shows a short text: on hover with a mouse, on tap with a finger. Closes when
// you tap elsewhere or press Escape.
export default function InfoTip({ text, label }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    if (!open) return
    const outside = (e) => !box.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span
      ref={box}
      className="relative inline-flex"
      onMouseEnter={(e) => e.nativeEvent.pointerType !== 'touch' && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <circle cx="12" cy="7.8" r=".6" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-20 mt-1 w-56 rounded-xl bg-ink px-3 py-2 text-left text-xs leading-snug text-paper shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  )
}
