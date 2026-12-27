import { RING_GLOW, RING_GRADIENT, ringMask } from './ring.js'

// A round button with the bright ring around it and nothing behind it, like the 100% icons.
export default function RingBadge({ label, onClick, children, className = 'size-20' }) {
  const cut = ringMask(3.5)
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ filter: RING_GLOW }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{ background: RING_GRADIENT, WebkitMask: cut, mask: cut }}
      />
      <span className="flex flex-col items-center leading-none">{children}</span>
    </button>
  )
}
