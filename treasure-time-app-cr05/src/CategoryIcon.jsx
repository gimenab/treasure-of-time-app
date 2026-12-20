// Icons for the categories and for the progress states (CR-05).
// Two sets: 'svg' (drawn here, the same on every phone) and 'emoji' (the ones the founder picked,
// they look different on each system). Change ICON_STYLE to switch.
export const ICON_STYLE = 'svg'

// Default categories. Categories the user creates get the star.
const EMOJI = { health: '💖', home: '🧱', work: '🪙', study: '💎', other: '⭐' }
const SQUARE_EMOJI = { zero: '⬛', low: '🟥' }

const shapes = {
  health: (
    <>
      <path d="M12 21.4C5.2 16.6 2.4 12.9 2.4 9.1c0-3 2.3-5.3 5.2-5.3 1.7 0 3.4.9 4.4 2.5 1-1.6 2.7-2.5 4.4-2.5 2.9 0 5.2 2.3 5.2 5.3 0 3.8-2.8 7.5-9.6 12.3Z" fill="#E5566D" />
      <path d="M12 21.4c6.8-4.8 9.6-8.5 9.6-12.3 0-.6-.1-1.2-.3-1.7-1.1 4.3-4.6 8.1-9.3 10.7v3.3Z" fill="#C93F59" />
      <ellipse cx="7.3" cy="7.6" rx="2.2" ry="1.4" transform="rotate(-35 7.3 7.6)" fill="#fff" opacity=".6" />
    </>
  ),
  home: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="3" fill="#FBE6C8" />
      <g fill="#F58A1F">
        <rect x="3.3" y="5.3" width="8" height="4" rx="1" />
        <rect x="12.3" y="5.3" width="8.4" height="4" rx="1" />
        <rect x="3.3" y="10" width="3.8" height="4" rx="1" />
        <rect x="8.1" y="10" width="8.1" height="4" rx="1" />
        <rect x="17.2" y="10" width="3.5" height="4" rx="1" />
        <rect x="3.3" y="14.7" width="8" height="4" rx="1" />
        <rect x="12.3" y="14.7" width="8.4" height="4" rx="1" />
      </g>
      <g fill="#fff" opacity=".35">
        <rect x="4" y="5.7" width="6.5" height="1" rx=".5" />
        <rect x="13" y="5.7" width="7" height="1" rx=".5" />
        <rect x="8.8" y="10.4" width="6.7" height="1" rx=".5" />
        <rect x="4" y="15.1" width="6.5" height="1" rx=".5" />
        <rect x="13" y="15.1" width="7" height="1" rx=".5" />
      </g>
    </>
  ),
  work: (
    <>
      <circle cx="12" cy="12" r="9.6" fill="#FFD43B" />
      <circle cx="12" cy="12" r="7" fill="none" stroke="#F0AE00" strokeWidth="1.5" />
      <path d="M12 7.4l1.3 3.3 3.3 1.3-3.3 1.3L12 16.6l-1.3-3.3L7.4 12l3.3-1.3Z" fill="#F0AE00" />
      <path d="M5.6 8.2A7.6 7.6 0 0 1 10 4.7" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".65" />
    </>
  ),
  study: (
    <>
      <path d="M6.2 3.8h11.6l4.2 5.7-10 11.7L2 9.5Z" fill="#58A8EA" />
      <path d="M2 9.5l4.2-5.7L9 9.5Z" fill="#8FCBF8" />
      <path d="M6.2 3.8h11.6L15 9.5H9Z" fill="#B5DEFC" />
      <path d="M17.8 3.8 22 9.5h-7Z" fill="#3F8FD6" />
      <path d="M2 9.5h20L12 21.2Z" fill="#3F8FD6" />
      <path d="M9 9.5h6L12 21.2Z" fill="#58A8EA" />
    </>
  ),
  other: (
    <path d="m12 2.8 2.7 5.7 6.2.8-4.6 4.3 1.2 6.1L12 16.6 6.5 19.7l1.2-6.1L3.1 9.3l6.2-.8Z" fill="#9B7BE0" />
  ),
  zero: <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#2A2A35" />,
  low: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#DC4A5A" />
      <rect x="5.3" y="5" width="9" height="2.2" rx="1.1" fill="#fff" opacity=".4" />
    </>
  ),
}

// state: 'full' (the category icon, full color), 'gray' (the category icon, greyed out),
// 'zero' (black square) or 'low' (red square).
export default function CategoryIcon({ id, state = 'full', className = 'size-7' }) {
  const key = state === 'zero' || state === 'low' ? state : (EMOJI[id] ? id : 'other')
  const grey = state === 'gray' ? { filter: 'grayscale(1)', opacity: 0.6 } : undefined
  if (ICON_STYLE === 'emoji') {
    const glyph = key === 'zero' || key === 'low' ? SQUARE_EMOJI[key] : EMOJI[key]
    return (
      <span aria-hidden="true" className={`inline-flex items-center justify-center leading-none ${className}`} style={{ fontSize: '1.2em', ...grey }}>
        {glyph}
      </span>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} style={grey}>
      {shapes[key]}
    </svg>
  )
}
