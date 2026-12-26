import { MeterIcon } from './CategoryIcon.jsx'
import { copy } from './copy.js'
import { getDay } from './day.js'
import { dayProgressByCategory } from './progress.js'

const t = copy.dayProgress

// How the day is going, by area (CR-05, CR-07): a black circle at 0%, a red one from 1 to 49%, the
// area's icon in grey from 50 to 74%, in color from 75 to 99%, and in color inside a bright ring at
// 100%. The percentage goes next to it.
export default function DayProgress({ state, dayKey }) {
  const items = dayProgressByCategory(state, getDay(state, dayKey), dayKey)
  if (items.length === 0) return null
  return (
    <ul aria-label={t.title} className="mt-3 grid grid-cols-2 gap-2">
      {items.map(({ category, percent, level }) => (
        <li
          key={category.id}
          aria-label={t.label(category.name, percent)}
          className="flex items-center gap-2 rounded-2xl bg-card px-3 py-2 shadow-sm"
        >
          <span className="flex w-12 shrink-0 items-center justify-center">
            <MeterIcon id={category.id} level={level} />
          </span>
          <span className="min-w-0 text-sm">
            <span className="block truncate text-muted">{category.name}</span>
            <span className="font-semibold">{percent}%</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
