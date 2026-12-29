// Daily list rules (B-04 to B-06). Pure functions: they take the state and return a new one.
import { todayKey } from './date.js'
import { countTask } from './wildcard.js'

export const DIFFICULT_MINUTES = 10 // C-17, scale 2 (was 20)
export const DAY_BONUS = 5 // C-17, scale 2 (was 10)

const weekday = (key) => new Date(`${key}T12:00:00`).getDay()

export function yesterdayKey(key) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() - 1)
  return todayKey(d)
}

// Routine tasks scheduled for a given day (B-04).
// A task can start on a later day (`from`) and stop on a day (`until`, set when it is removed).
export function scheduledTasks(tasks, key) {
  return tasks.filter(({ repeat, from, until }) => {
    if (from && key < from) return false
    if (until && key > until) return false
    if (repeat.type === 'daily') return true
    if (repeat.type === 'days') return repeat.days.includes(weekday(key))
    return repeat.date === key
  })
}

export function emptyDay() {
  return { done: [], difficult: [], bonus: false, steps: {}, paid: {} }
}

// Days saved before steps existed have no `steps`.
export const getDay = (state, key) => {
  const day = state.days?.[key]
  return day ? { steps: {}, paid: {}, ...day } : emptyDay()
}

// Steps of a task and the ones ticked on a day (CR-04). Minutes are earned per task, not per step.
export const stepsOf = (task) => task.steps ?? []
export const doneStepIds = (day, task) =>
  (day.steps?.[task.id] ?? []).filter((id) => stepsOf(task).some((s) => s.id === id))

const withDay = (state, key, day) => ({ ...state, days: { ...state.days, [key]: day } })

// The bonus counts every routine task scheduled today plus every difficult task (C-17, row 10).
function allDone(state, key, day) {
  const routine = scheduledTasks(state.tasks, key)
  const total = routine.length + day.difficult.length
  return (
    total > 0 &&
    routine.every((t) => day.done.includes(t.id)) &&
    day.difficult.every((d) => d.done)
  )
}

// Adds or takes back the bonus so it always matches the list. Never below 0 (row 9).
function settleBonus(state, key, day) {
  const complete = allDone(state, key, day)
  if (complete && !day.bonus) {
    return { ...withDay(state, key, { ...day, bonus: true }), treasure: state.treasure + DAY_BONUS }
  }
  if (!complete && day.bonus) {
    return {
      ...withDay(state, key, { ...day, bonus: false }),
      treasure: Math.max(0, state.treasure - DAY_BONUS),
    }
  }
  return withDay(state, key, day)
}

// Marks or undoes a task with the day already holding its final steps. `done` is the wanted state.
function applyDone(state, key, task, day, done) {
  const marked = day.done.includes(task.id)
  if (done === marked) return settleBonus(state, key, day)
  // Undo gives back what was paid when the task was done, even if its value was edited since (CR-11).
  const paid = day.paid ?? {}
  const minutes = marked ? (paid[task.id] ?? task.minutes) : task.minutes
  const next = countTask(
    { ...state, treasure: marked ? Math.max(0, state.treasure - minutes) : state.treasure + minutes },
    marked ? -1 : 1,
  )
  const doneList = marked ? day.done.filter((id) => id !== task.id) : [...day.done, task.id]
  const { [task.id]: _gone, ...rest } = paid
  return settleBonus(next, key, { ...day, done: doneList, paid: marked ? rest : { ...paid, [task.id]: task.minutes } })
}

// Mark or undo a routine task (B-05). Undo only exists for the same day, never below 0.
// A task with steps: ticking it ticks all its steps, unticking it clears them.
export function toggleTask(state, key, taskId) {
  const task = state.tasks.find((t) => t.id === taskId)
  const day = getDay(state, key)
  const marked = day.done.includes(taskId)
  const steps = stepsOf(task)
  const nextDay = steps.length
    ? { ...day, steps: { ...day.steps, [taskId]: marked ? [] : steps.map((s) => s.id) } }
    : day
  return applyDone(state, key, task, nextDay, !marked)
}

// Tick or untick one step. The task is completed when its last step is ticked, and taken back
// (same rule as undo) when a step is unticked.
export function toggleStep(state, key, taskId, stepId) {
  const task = state.tasks.find((t) => t.id === taskId)
  const day = getDay(state, key)
  const current = doneStepIds(day, task)
  const next = current.includes(stepId) ? current.filter((id) => id !== stepId) : [...current, stepId]
  const complete = stepsOf(task).length > 0 && stepsOf(task).every((s) => next.includes(s.id))
  return applyDone(state, key, task, { ...day, steps: { ...day.steps, [taskId]: next } }, complete)
}

// Difficult task (B-06): written in the user's own words, +20, more than one allowed.
export function addDifficult(state, key, title) {
  const day = getDay(state, key)
  const item = { id: `difficult-${Date.now()}`, title: title.trim(), done: false }
  return settleBonus(state, key, { ...day, difficult: [...day.difficult, item] })
}

export function toggleDifficult(state, key, id) {
  const day = getDay(state, key)
  const item = day.difficult.find((d) => d.id === id)
  const treasure = item.done
    ? Math.max(0, state.treasure - DIFFICULT_MINUTES)
    : state.treasure + DIFFICULT_MINUTES
  const difficult = day.difficult.map((d) => (d.id === id ? { ...d, done: !d.done } : d))
  return settleBonus(countTask({ ...state, treasure }, item.done ? -1 : 1), key, { ...day, difficult })
}

// An unmarked difficult task can be removed the same day (it was never earned).
export function removeDifficult(state, key, id) {
  const day = getDay(state, key)
  const difficult = day.difficult.filter((d) => d.id !== id || d.done)
  return settleBonus(state, key, { ...day, difficult })
}

// "Yesterday: X · add again" (row 5). Unfinished difficult tasks from yesterday that are not
// already on today's list. If ignored, they simply stop showing the day after.
export function yesterdaySuggestions(state, key) {
  const today = getDay(state, key).difficult.map((d) => d.title)
  return getDay(state, yesterdayKey(key)).difficult.filter(
    (d) => !d.done && !today.includes(d.title),
  )
}
