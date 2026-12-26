// Icons for the areas, the tags and the progress states (CR-05, redrawn in CR-07).
// One style for all: the same dark grey outline, the same line width, flat colors with one darker
// shade. They are drawn in a 48 x 48 box from the founder's references (brick wall, coin, two gems,
// heart and brain, crowned gem, gold bars, notebook).
const OUT = '#3A3A46'
const SW = 2.2
const s = { stroke: OUT, strokeWidth: SW, strokeLinejoin: 'round', strokeLinecap: 'round' }

// A gem centered on (0, 0), 28 wide. `c` has six fills, light to dark.
function Gem({ c, transform }) {
  const T1 = '-8,-10', T2 = '8,-10', G1 = '-14,-2', G2 = '-4.5,-2', G3 = '4.5,-2', G4 = '14,-2', E = '0,15'
  return (
    <g transform={transform} {...s}>
      <polygon points={`${T1} ${G1} ${G2}`} fill={c[1]} />
      <polygon points={`${T1} ${T2} ${G3} ${G2}`} fill={c[0]} />
      <polygon points={`${T2} ${G4} ${G3}`} fill={c[2]} />
      <polygon points={`${G1} ${G2} ${E}`} fill={c[3]} />
      <polygon points={`${G2} ${G3} ${E}`} fill={c[4]} />
      <polygon points={`${G3} ${G4} ${E}`} fill={c[5]} />
    </g>
  )
}
const BLUE = ['#7CCBFA', '#5BB4F0', '#4AA3E3', '#3F95D8', '#4FA6E6', '#2F7DBB']
const CYAN = ['#8CEBFF', '#5DDCF7', '#38C8EE', '#2FC0EB', '#45D2F5', '#1FA7D6']

const sparkle = (x, y, r, fill) => (
  <path
    key={`${x}-${y}`}
    d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
    fill={fill}
    {...s}
    strokeWidth={1.6}
  />
)

// One gold bar whose front-left corner is at (x, y).
const bar = (x, y) => (
  <g key={`${x}-${y}`} {...s}>
    <path d={`M${x + 3} ${y - 8}H${x + 13}L${x + 18} ${y - 12}H${x + 8}Z`} fill="#FFE27A" />
    <path d={`M${x} ${y}H${x + 16}L${x + 13} ${y - 8}H${x + 3}Z`} fill="#F8C93D" />
    <path d={`M${x + 16} ${y}L${x + 21} ${y - 4}L${x + 18} ${y - 12}L${x + 13} ${y - 8}Z`} fill="#EE9338" />
  </g>
)

const brick = (x, y, w) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={7.2} rx={2} fill="#F58E70" {...s} />

const shapes = {
  // Health: half heart, half brain.
  health: (
    <>
      <path d="M24 42C12.5 33.5 5 27 5 19c0-6.5 4.5-11 10.2-11 3.8 0 7 2 8.8 5Z" fill="#F0606A" {...s} />
      <path
        d="M24 13c1-4.5 6-6.5 9.5-4.5C37 7 41.5 9.5 41.5 14c3.5 1 4 6.5 1 9 3 3 1.5 8.5-2.5 9.5-1 4-6 6-9.5 4-2 3-5 4.5-7 5.5Z"
        fill="#F28DC2"
        {...s}
      />
      <path d="M29 14c2 1.5 2 4 0 5M36 15c-2 1.5-1 4.5 2 4.5M30 26c2.5-2 5.5-1 6 2M35 33c-2-1-4 0-4.5 2" fill="none" {...s} strokeWidth={1.8} />
      <path d="M9.5 19c0-4 2.5-6.5 6-6.5" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity=".7" />
    </>
  ),
  // Home: a brick wall.
  home: (
    <>
      <rect x="4" y="5" width="40" height="38" rx="5" fill="#D5523F" {...s} />
      {brick(6.5, 7.5, 8.5)}
      {brick(17.2, 7.5, 13.4)}
      {brick(32.8, 7.5, 8.7)}
      {brick(6.5, 16.5, 16)}
      {brick(24.7, 16.5, 16.8)}
      {brick(6.5, 25.5, 8.5)}
      {brick(17.2, 25.5, 13.4)}
      {brick(32.8, 25.5, 8.7)}
      {brick(6.5, 34.5, 16)}
      {brick(24.7, 34.5, 16.8)}
    </>
  ),
  // Work: a coin with a dollar sign.
  work: (
    <>
      <circle cx="24" cy="24" r="19" fill="#FFD43B" {...s} />
      <circle cx="24" cy="24" r="13.5" fill="#F59E0B" {...s} />
      <path d="M13.5 14A13.5 13.5 0 0 1 24 10.5" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity=".6" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(.9 1.2)" stroke="#C26A00" strokeWidth={3.6}>
        <path d="M24 12.5v23" />
        <path d="M29.5 18.5c-.5-4-10.5-4-10.5 1.5 0 5 10.5 3.5 10.5 9 0 5-10 5-10.5.5" />
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke="#FFF3B0" strokeWidth={3.6}>
        <path d="M24 12.5v23" />
        <path d="M29.5 18.5c-.5-4-10.5-4-10.5 1.5 0 5 10.5 3.5 10.5 9 0 5-10 5-10.5.5" />
      </g>
    </>
  ),
  // Art: two gems.
  art: (
    <>
      <Gem c={BLUE} transform="translate(16 18) rotate(-16)" />
      <Gem c={BLUE} transform="translate(30 28) rotate(8) scale(1.1)" />
    </>
  ),
  // Tag: crowned gem.
  crown: (
    <>
      <Gem c={CYAN} transform="translate(24 28) scale(1.250)" />
      <path d="M14.5 15.5 12.5 6l6.5 4.5L24 4l5 6.5L35.5 6l-2 9.5Z" fill="#FFD98A" {...s} />
      <circle cx="24" cy="10.5" r="1.8" fill="#FF6B81" {...s} strokeWidth={1.4} />
      {sparkle(41, 21, 4, '#FFC043')}
      {sparkle(7, 12, 3.5, '#FFC043')}
    </>
  ),
  // Tag: gold bars.
  gold: (
    <>
      {bar(3, 41)}
      {bar(24, 41)}
      {bar(13.5, 29.5)}
      {sparkle(9, 10, 4, '#FFD54A')}
      {sparkle(38, 9, 5, '#FFD54A')}
    </>
  ),
  // Tag: agenda (notebook with a heart and a pen).
  agenda: (
    <>
      <rect x="38" y="8" width="5" height="23" rx="2.5" fill="#C3C4D0" {...s} />
      <path d="M38 31h5l-2.5 6Z" fill="#C3C4D0" {...s} />
      <rect x="8" y="4" width="28" height="38" rx="4" fill="#FF9BEF" {...s} />
      <path d="M12 4h2.5v38H12a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z" fill="#9055B0" {...s} />
      <rect x="9" y="40" width="28" height="4.5" rx="2" fill="#EEEAFB" {...s} />
      <path d="M25 24c-6-4.5-8-7-8-9.5 0-2.3 1.8-3.7 3.6-3.7 1.9 0 3.4 1.2 4.4 2.8 1-1.6 2.5-2.8 4.4-2.8 1.8 0 3.6 1.4 3.6 3.7 0 2.5-2 5-8 9.5Z" fill="#9055B0" {...s} />
      <rect x="18" y="30" width="14" height="5" rx="2" fill="#9055B0" {...s} />
      <rect x="33" y="22" width="9.5" height="6.5" rx="3" fill="#FF9BEF" {...s} />
      <circle cx="36" cy="25.2" r=".9" fill={OUT} />
    </>
  ),
  // Areas the user creates.
  other: (
    <path d="m24 5 5.5 11.5 12.5 1.7-9.2 8.7 2.4 12.4L24 33.2 12.8 39.3l2.4-12.4L6 18.2l12.5-1.7Z" fill="#9B7BE0" {...s} />
  ),
  // Progress below 50%: a black circle at 0, a red one from 1 to 49.
  zero: <circle cx="24" cy="24" r="18" fill="#2A2A35" stroke="#1B1B22" strokeWidth={SW} />,
  low: (
    <>
      <circle cx="24" cy="24" r="18" fill="#E5484D" {...s} />
      <path d="M13 18a12 12 0 0 1 8-6" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity=".5" />
    </>
  ),
}

// The Study category became Art (CR-07): saved data keeps its "study" id and shows the Art icon.
const ALIASES = { study: 'art' }

// state: 'full' (color), 'gray' (greyed out), 'zero' (black circle) or 'low' (red circle).
export default function CategoryIcon({ id, state = 'full', className = 'size-7' }) {
  const key = state === 'zero' || state === 'low' ? state : shapes[ALIASES[id] ?? id] ? (ALIASES[id] ?? id) : 'other'
  const grey = state === 'gray' ? { filter: 'grayscale(1)', opacity: 0.6 } : undefined
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={`shrink-0 ${className}`} style={grey}>
      {shapes[key]}
    </svg>
  )
}

// How far along something is (CR-07): 0 black circle, 1 to 49 red circle, 50 to 74 the icon in grey,
// 75 to 99 the icon in color, 100 the icon in color inside a bright ring.
export function MeterIcon({ id, level, className = 'size-7' }) {
  if (level === 'zero' || level === 'low') return <CategoryIcon id={id} state={level} className={className} />
  if (level === 'half' || level === 'none') return <CategoryIcon id={id} state="gray" className={className} />
  if (level === 'high') return <CategoryIcon id={id} state="full" className={className} />
  // 100%: the icon in color with a ring of its own, 3.5 px thick, with some air between them and
  // no background behind it. The ring is a gradient cut out with a mask so the middle stays clear.
  const cut = 'radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px))'
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ padding: 6.5, filter: 'drop-shadow(0 0 3px rgba(255, 168, 0, .45))' }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background: 'conic-gradient(from 200deg, #FFC107, #FF4F8B, #8E6CEF, #2FB7F0, #FFC107)',
          WebkitMask: cut,
          mask: cut,
        }}
      />
      <CategoryIcon id={id} state="full" className={className} />
    </span>
  )
}
