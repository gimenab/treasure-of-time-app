import { todayKey } from './date.js'

// A new task repeats every day from today.
export const newRepeat = () => ({ type: 'daily', days: [], date: todayKey() })

// A repeat is valid unless "some days" has no day picked.
export const repeatOk = (r) => r.type !== 'days' || r.days.length > 0
