import CategoryIcon from './CategoryIcon.jsx'
import { copy } from './copy.js'
import { getDay } from './day.js'
import { dayProgressByCategory } from './progress.js'

const t = copy.dayProgress

// How the day is going, by category (CR-05): the category's icon greyed out at 50 to 99% (one icon
// from 50 to 74%, two from 75 to 99%), in full color at 100%; a red square from 1 to 49% and a
// black one at 0%. The percentage goes next to it.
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
          <span className="flex min-w-[3.75rem] shrink-0 items-center gap-0.5">
            {level === 'zero' && <CategoryIcon id={category.id} state="zero" />}
            {level === 'low' && <CategoryIcon id={category.id} state="low" />}
            {level === 'half' && <CategoryIcon id={category.id} state="gray" />}
            {level === 'high' && (
              <>
                <CategoryIcon id={category.id} state="gray" />
                <CategoryIcon id={category.id} state="gray" />
              </>
            )}
            {level === 'full' && <CategoryIcon id={category.id} state="full" />}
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
