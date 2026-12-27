// Small line icons for the actions (export, restore, delete, back).
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const DownloadIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M12 4v11" />
    <path d="m7.5 11 4.5 4.5L16.5 11" />
    <path d="M5 19h14" />
  </svg>
)

export const UploadIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M12 15V4" />
    <path d="m7.5 8 4.5-4.5L16.5 8" />
    <path d="M5 19h14" />
  </svg>
)

export const TrashIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M4 7h16" />
    <path d="M9 7V4.5h6V7" />
    <path d="m6.5 7 1 12.5h9L17.5 7" />
    <path d="M10 11v5M14 11v5" />
  </svg>
)

export const BackIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M20 12H5" />
    <path d="m11 6-6 6 6 6" />
  </svg>
)

export const PencilIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
)


export const HourglassIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M6 3h12M6 21h12" />
    <path d="M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />
  </svg>
)
