/* // The week by area and by tag (CR-07). A week runs Monday to Sunday. Each task scheduled on a day
// counts for that day (100% if done, otherwise the share of its steps that are ticked). A percentage
// is the average over every task scheduled in the week so far, for an area or for a tag.
// Closed weeks are saved as they were, so editing tasks later does not rewrite history.
import { TAGS } from './catalog.js'
import { todayKey } from './date.js'
import { getDay, scheduledTasks } from './day.js'
import { taskProgress, toPercent } from './progress.js'
// import { monthsList } from './weeks.js'

export function addDays(key, n) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + n)
  return todayKey(d)
}

export function mondayOf(key) {
  const d = new Date(`${key}T12:00:00`)
  return addDays(key, -((d.getDay() + 6) % 7))
}

export const weekKeys = (monday) => Array.from({ length: 7 }, (_, i) => addDays(monday, i))

// Everything for one week up to `through` (the end of the week for a closed one, today for this one).
export function weekSummary(state, monday, through) {
  const keys = weekKeys(monday).filter((k) => k <= through)
  const tasks = [...state.tasks, ...(state.retired ?? [])]
  const bucket = () => ({ sum: 0, n: 0 })
  const all = bucket()
  const areas = Object.fromEntries(state.categories.map((c) => [c.id, bucket()]))
  const tags = Object.fromEntries(TAGS.map((id) => [id, bucket()]))
  let done = 0
  const add = (b, p) => {
    b.sum += p
    b.n += 1
  }

  for (const key of keys) {
    const day = getDay(state, key)
    for (const task of scheduledTasks(tasks, key)) {
      const p = taskProgress(task, day)
      add(all, p)
      if (day.done.includes(task.id)) done += 1
      if (areas[task.category]) add(areas[task.category], p)
      for (const tag of task.tags ?? []) if (tags[tag]) add(tags[tag], p)
    }
  }
  const percent = (b) => (b.n ? toPercent(b.sum / b.n) : null)
  return {
    start: monday,
    end: addDays(monday, 6),
    through: keys.length ? keys[keys.length - 1] : monday,
    tasksDone: done,
    tasksTotal: all.n,
    percent: percent(all),
    areas: state.categories.map((c) => ({ id: c.id, name: c.name, percent: percent(areas[c.id]) })),
    tags: TAGS.map((id) => ({ id, percent: percent(tags[id]) })),
  }
}

// Saves every finished week that has tasks and was not saved yet. Returns the same object if
// there is nothing to save.
export function closeWeeks(state, key) {
  const thisMonday = mondayOf(key)
  const firstDays = [...Object.keys(state.days ?? {}), ...state.tasks.map((t) => t.from).filter(Boolean)].sort()
  if (!firstDays.length) return state
  let weeks = state.weeks ?? {}
  let changed = false
  for (let monday = mondayOf(firstDays[0]); monday < thisMonday; monday = addDays(monday, 7)) {
    if (weeks[monday]) continue
    const summary = weekSummary(state, monday, addDays(monday, 6))
    if (summary.tasksTotal > 0) {
      weeks = { ...weeks, [monday]: summary }
      changed = true
    }
  }
  return changed ? { ...state, weeks } : state
}

// This week so far, then the saved weeks, newest first.
export function weeksList(state, key) {
  const monday = mondayOf(key)
  const saved = Object.values(state.weeks ?? {})
    .filter((w) => w.start < monday)
    .sort((a, b) => (a.start < b.start ? 1 : -1))
  return [{ ...weekSummary(state, monday, key), current: true }, ...saved]
}
*/ 

// The week and the month by area and by tag (CR-07, CR-08). Only Monday to Friday count. Each task
// scheduled on a day counts for that day (100% if done, otherwise the share of its steps that are
// ticked). A percentage is the average over every task scheduled in the period so far, for an area
// or for a tag. Finished weeks are saved as they were, so editing tasks later does not rewrite
// history; months are worked out from the days (removed tasks are kept for that).
import { TAGS } from './catalog.js'
import { todayKey } from './date.js'
import { getDay, scheduledTasks } from './day.js'
import { taskProgress, toPercent } from './progress.js'

// How many days of the week count, starting on Monday: 5 = Monday to Friday, 7 = the whole week.
export const TRACKED_DAYS = 5
// Version of a saved week: when it changes, saved weeks are worked out again.
const VERSION = 2

export function addDays(key, n) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + n)
  return todayKey(d)
}

export function mondayOf(key) {
  const d = new Date(`${key}T12:00:00`)
  return addDays(key, -((d.getDay() + 6) % 7))
}

// 0 for Monday ... 6 for Sunday.
export const weekdayIndex = (key) => (new Date(`${key}T12:00:00`).getDay() + 6) % 7

export const weekKeys = (monday) => Array.from({ length: TRACKED_DAYS }, (_, i) => addDays(monday, i))

// Every counted day of a month ("YYYY-MM").
export function monthKeys(month) {
  const keys = []
  for (let d = new Date(`${month}-01T12:00:00`); todayKey(d).startsWith(month); d.setDate(d.getDate() + 1)) {
    const key = todayKey(d)
    if (weekdayIndex(key) < TRACKED_DAYS) keys.push(key)
  }
  return keys
}

const bucket = () => ({ sum: 0, n: 0 })
const average = (b) => (b.n ? toPercent(b.sum / b.n) : null)

// Everything for a list of days, up to `through` (days after it do not count yet).
function summarize(state, keys, through) {
  const counted = keys.filter((k) => k <= through)
  const tasks = [...state.tasks, ...(state.retired ?? [])]
  const all = bucket()
  const areas = Object.fromEntries(state.categories.map((c) => [c.id, bucket()]))
  const tags = Object.fromEntries(TAGS.map((id) => [id, bucket()]))
  const perDay = {}
  let done = 0
  const add = (b, p) => {
    b.sum += p
    b.n += 1
  }

  for (const key of counted) {
    const day = getDay(state, key)
    const today = bucket()
    for (const task of scheduledTasks(tasks, key)) {
      const p = taskProgress(task, day)
      add(all, p)
      add(today, p)
      if (day.done.includes(task.id)) done += 1
      if (areas[task.category]) add(areas[task.category], p)
      for (const tag of task.tags ?? []) if (tags[tag]) add(tags[tag], p)
    }
    perDay[key] = average(today)
  }
  return {
    tasksDone: done,
    tasksTotal: all.n,
    percent: average(all),
    areas: state.categories.map((c) => ({ id: c.id, name: c.name, percent: average(areas[c.id]) })),
    tags: TAGS.map((id) => ({ id, percent: average(tags[id]) })),
    // the picture of the period: each day's own percentage (null: nothing scheduled, or not yet)
    days: keys.map((key) => ({ key, day: Number(key.slice(8)), col: weekdayIndex(key), percent: perDay[key] ?? null })),
  }
}

export function weekSummary(state, monday, through) {
  const keys = weekKeys(monday)
  return { v: VERSION, start: monday, end: keys[keys.length - 1], ...summarize(state, keys, through) }
}

export function monthSummary(state, month, through) {
  return { month, ...summarize(state, monthKeys(month), through) }
}

// Saves every finished week that has tasks and was not saved yet (or was saved with an older
// version). Returns the same object if there is nothing to save.
export function closeWeeks(state, key) {
  const thisMonday = mondayOf(key)
  const firstDays = [...Object.keys(state.days ?? {}), ...state.tasks.map((t) => t.from).filter(Boolean)].sort()
  if (!firstDays.length) return state
  let weeks = state.weeks ?? {}
  let changed = false
  for (let monday = mondayOf(firstDays[0]); monday < thisMonday; monday = addDays(monday, 7)) {
    if (weeks[monday]?.v === VERSION) continue
    const summary = weekSummary(state, monday, addDays(monday, 6))
    if (summary.tasksTotal > 0) {
      weeks = { ...weeks, [monday]: summary }
      changed = true
    }
  }
  return changed ? { ...state, weeks } : state
}

// This week so far, then the saved weeks, newest first.
export function weeksList(state, key) {
  const monday = mondayOf(key)
  const saved = Object.values(state.weeks ?? {})
    .filter((w) => w.start < monday)
    .sort((a, b) => (a.start < b.start ? 1 : -1))
  return [{ ...weekSummary(state, monday, key), current: true }, ...saved]
}

const nextMonth = (m) => {
  const [y, mo] = m.split('-').map(Number)
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`
}

// This month so far, then the earlier months that had tasks, newest first.
export function monthsList(state, key) {
  const thisMonth = key.slice(0, 7)
  const firstDays = [...Object.keys(state.days ?? {}), ...state.tasks.map((t) => t.from).filter(Boolean)].sort()
  const earlier = []
  if (firstDays.length) {
    for (let m = firstDays[0].slice(0, 7); m < thisMonth; m = nextMonth(m)) {
      const summary = monthSummary(state, m, `${m}-31`)
      if (summary.tasksTotal > 0) earlier.push(summary)
    }
  }
  return [{ ...monthSummary(state, thisMonth, key), current: true }, ...earlier.reverse()]
}
