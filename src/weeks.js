// The week by area and by tag (CR-07). A week runs Monday to Sunday. Each task scheduled on a day
// counts for that day (100% if done, otherwise the share of its steps that are ticked). A percentage
// is the average over every task scheduled in the week so far, for an area or for a tag.
// Closed weeks are saved as they were, so editing tasks later does not rewrite history.
import { TAGS } from './catalog.js'
import { todayKey } from './date.js'
import { getDay, scheduledTasks } from './day.js'
import { taskProgress, toPercent } from './progress.js'
import { monthsList, weeksList } from './weeks.js'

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
