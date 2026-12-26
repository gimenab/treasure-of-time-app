import CategoryIcon, { MeterIcon } from './CategoryIcon.jsx'
import { copy } from './copy.js'
import { formatDate } from './date.js'
import { levelOf } from './progress.js'
import { weeksList } from './weeks.js'

const t = copy.weeks

// A meter: the icon in the state its percentage asks for, and the percentage under it.
function Meter({ id, label, percent }) {
  return (
    <li className="flex flex-col items-center gap-1 text-center" aria-label={`${label}: ${percent === null ? t.none : `${percent}%`}`}>
      <span className="flex h-12 items-center justify-center">
        {percent === null ? <CategoryIcon id={id} state="gray" className="size-8 opacity-50" /> : <MeterIcon id={id} level={levelOf(percent)} className="size-8" />}
      </span>
      <span className="text-xs text-muted">{label}</span>
      <span className="text-sm font-semibold">{percent === null ? t.none : `${percent}%`}</span>
    </li>
  )
}

// One week as a card to look at: tasks done, then the areas and the tags (CR-07).
function WeekCard({ week }) {
  return (
    <li className="rounded-2xl bg-card p-4 shadow-md">
      <p className="text-xs uppercase tracking-wide text-muted">{week.current ? t.current : ''}</p>
      <h3 className="font-display text-accent text-lg">{t.title(formatDate(week.start), formatDate(week.end))}</h3>
      <p className="mt-1 font-display text-3xl">{t.tasks(week.tasksDone, week.tasksTotal)}</p>

      <h4 className="mt-4 text-sm font-semibold text-muted">{t.areas}</h4>
      <ul className="mt-2 grid grid-cols-4 gap-1">
        {week.areas.map((a) => (
          <Meter key={a.id} id={a.id} label={a.name} percent={a.percent} />
        ))}
      </ul>

      <h4 className="mt-4 text-sm font-semibold text-muted">{t.tagsTitle}</h4>
      <ul className="mt-2 grid grid-cols-3 gap-1">
        {week.tags.map((tag) => (
          <Meter key={tag.id} id={tag.id} label={copy.tags[tag.id].short} percent={tag.percent} />
        ))}
      </ul>
    </li>
  )
}

// "Semanas": this week so far, then the ones that already passed, as a feed after the agenda.
export default function Weeks({ state, dayKey }) {
  const [current, ...past] = weeksList(state, dayKey)
  return (
    <div>
      <ul className="mt-4 space-y-4">
        {current.tasksTotal > 0 ? <WeekCard week={current} /> : <li className="text-sm text-muted">{t.empty}</li>}
      </ul>
      <p className="mt-3 text-xs text-muted">{t.hint}</p>
      {past.length > 0 && (
        <>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted">{t.previous}</h3>
          <ul className="mt-3 space-y-4">
            {past.map((w) => (
              <WeekCard key={w.start} week={w} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
