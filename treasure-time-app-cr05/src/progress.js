// Progress of the day by category (CR-05). A task counts 100% when it is done, otherwise the share of
// its steps that are ticked (a task with 4 steps and 2 ticked is 50%). A category is the average of
// its tasks scheduled today. Minutes are not affected: they are still earned per finished task.
import { doneStepIds, scheduledTasks, stepsOf } from './day.js'

export function taskProgress(task, day) {
  if (day.done.includes(task.id)) return 1
  const steps = stepsOf(task)
  return steps.length ? doneStepIds(day, task).length / steps.length : 0
}

// 0 to 100, rounded down so that only a fully finished category shows 100%.
export const toPercent = (fraction) => Math.min(100, Math.floor(fraction * 100 + 1e-9))

// zero: 0%. low: 1 to 49%. half: 50 to 74%. high: 75 to 99%. full: 100%.
// (The founder's brief left 50% out of the ranges; it goes with 50 to 74%.)
export function levelOf(percent) {
  if (percent >= 100) return 'full'
  if (percent >= 75) return 'high'
  if (percent >= 50) return 'half'
  if (percent >= 1) return 'low'
  return 'zero'
}

// One entry per category that has tasks scheduled today. Categories without tasks are left out.
export function dayProgressByCategory(state, day, key) {
  const today = scheduledTasks(state.tasks, key)
  return (state.categories ?? [])
    .map((category) => {
      const tasks = today.filter((x) => x.category === category.id)
      if (!tasks.length) return null
      const fraction = tasks.reduce((sum, x) => sum + taskProgress(x, day), 0) / tasks.length
      const percent = toPercent(fraction)
      return { category, percent, level: levelOf(percent), tasks: tasks.length }
    })
    .filter(Boolean)
}
