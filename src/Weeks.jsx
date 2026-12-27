import { useState } from 'react'
import CategoryIcon, { MeterIcon } from './CategoryIcon.jsx'
import { copy } from './copy.js'
import { formatDate } from './date.js'
import Notes from './Notes.jsx'
import { levelOf } from './progress.js'
import { monthsList, weeksList } from './weeks.js'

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

// One day as a small picture: the star in the state of that day's overall percentage.
function DayIcon({ percent, className }) {
  // Nothing scheduled, or a day that has not come yet: an empty dashed circle, so it is not mistaken
  // for a grey (50 to 74%) day.
  return percent === null ? (
    <span aria-hidden="true" className={`${className} flex items-center justify-center`}>
      <span className="size-3/4 rounded-full border border-dashed border-ink/30" />
    </span>
  ) : (
    <MeterIcon id="other" level={levelOf(percent)} className={className} />
  )
}

// The week as a picture: Monday to Friday, each day with its own percentage.
function WeekPicture({ days }) {
  return (
    <ul className="mt-3 grid grid-cols-5 gap-1">
      {days.map((d, i) => (
        <li key={d.key} aria-label={t.dayLabel(t.dayLetters[i], d.day, d.percent)} className="flex flex-col items-center gap-0.5">
          <span className="text-[11px] text-muted">
            {t.dayLetters[i]} {d.day}
          </span>
          <span className="flex h-10 items-center justify-center">
            <DayIcon percent={d.percent} className="size-6" />
          </span>
          <span className="text-[11px] font-semibold">{d.percent === null ? t.none : `${d.percent}%`}</span>
        </li>
      ))}
    </ul>
  )
}

// The month as a picture: a calendar of weekdays, one small icon per day.
function MonthPicture({ days }) {
  return (
    <div className="mt-3">
      <ul className="grid grid-cols-5 gap-1 text-center text-[11px] text-muted" aria-hidden="true">
        {t.dayLetters.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
      <ul className="mt-1 grid grid-cols-5 gap-1">
        {Array.from({ length: days[0]?.col ?? 0 }, (_, i) => (
          <li key={`blank-${i}`} aria-hidden="true" />
        ))}
        {days.map((d) => (
          <li key={d.key} aria-label={t.dayLabel(t.dayLetters[d.col], d.day, d.percent)} className="flex flex-col items-center">
            <span className="text-[10px] text-muted">{d.day}</span>
            <span className="flex h-8 items-center justify-center">
              <DayIcon percent={d.percent} className="size-5" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// A week or a month as a card to look at: tasks done, the picture, then the areas and the tags.
function PeriodCard({ eyebrow, title, summary, picture }) {
  return (
    <li className="rounded-2xl bg-card p-4 shadow-md">
      <p className="text-xs uppercase tracking-wide text-muted">{eyebrow}</p>
      <h3 className="font-display text-accent text-lg">{title}</h3>
      <p className="mt-1 font-display text-3xl">{t.tasks(summary.tasksDone, summary.tasksTotal)}</p>
      {picture}

      <h4 className="mt-4 text-sm font-semibold text-muted">{t.areas}</h4>
      <ul className="mt-2 grid grid-cols-4 gap-1">
        {summary.areas.map((a) => (
          <Meter key={a.id} id={a.id} label={a.name} percent={a.percent} />
        ))}
      </ul>

      <h4 className="mt-4 text-sm font-semibold text-muted">{t.tagsTitle}</h4>
      <ul className="mt-2 grid grid-cols-3 gap-1">
        {summary.tags.map((tag) => (
          <Meter key={tag.id} id={tag.id} label={copy.tags[tag.id].short} percent={tag.percent} />
        ))}
      </ul>
    </li>
  )
}

function WeeksView({ state, dayKey }) {
  const [current, ...past] = weeksList(state, dayKey)
  const card = (w) => (
    <PeriodCard
      key={w.start}
      eyebrow={w.current ? t.current : ''}
      title={t.title(formatDate(w.start), formatDate(w.end))}
      summary={w}
      picture={<WeekPicture days={w.days} />}
    />
  )
  return (
    <div>
      <ul className="mt-4 space-y-4">{current.tasksTotal > 0 ? card(current) : <li className="text-sm text-muted">{t.empty}</li>}</ul>
      <p className="mt-3 text-xs text-muted">{t.hint}</p>
      {past.length > 0 && (
        <>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted">{t.previous}</h3>
          <ul className="mt-3 space-y-4">{past.map(card)}</ul>
        </>
      )}
    </div>
  )
}

function MonthsView({ state, dayKey }) {
  const [current, ...past] = monthsList(state, dayKey)
  const card = (m) => {
    const [year, month] = m.month.split('-')
    return (
      <PeriodCard
        key={m.month}
        eyebrow={m.current ? t.monthCurrent : ''}
        title={t.monthTitle(t.monthNames[Number(month) - 1], year)}
        summary={m}
        picture={<MonthPicture days={m.days} />}
      />
    )
  }
  return (
    <div>
      <ul className="mt-4 space-y-4">{current.tasksTotal > 0 ? card(current) : <li className="text-sm text-muted">{t.monthEmpty}</li>}</ul>
      <p className="mt-3 text-xs text-muted">{t.monthHint}</p>
      {past.length > 0 && (
        <>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted">{t.previousMonths}</h3>
          <ul className="mt-3 space-y-4">{past.map(card)}</ul>
        </>
      )}
    </div>
  )
}

// "Semanas": the weeks, the months and the notes, as a feed after the agenda (CR-07, CR-08).
export default function Weeks({ state, setState, dayKey }) {
  const [section, setSection] = useState('weeks')
  return (
    <div>
      <div className="mt-4 flex gap-2" role="group" aria-label={t.sections.weeks}>
        {['weeks', 'months', 'notes'].map((id) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            aria-pressed={section === id}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              section === id ? 'bg-accent text-paper' : 'border border-ink/20 text-muted'
            }`}
          >
            {t.sections[id]}
          </button>
        ))}
      </div>
      {section === 'weeks' && <WeeksView state={state} dayKey={dayKey} />}
      {section === 'months' && <MonthsView state={state} dayKey={dayKey} />}
      {section === 'notes' && <Notes state={state} setState={setState} />}
    </div>
  )
}
