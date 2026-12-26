// Reminders to take time (CR-07): when she opens the app after 8:00 and after 20:00, once for each,
// and only if there are minutes to take. The app cannot ring while it is closed: it asks when opened.
export const REMINDER_HOURS = [8, 20]

// The reminder slot that is due now ("YYYY-MM-DD-08" or "-20"), or null if there is none.
export function dueReminder(state, now, dayKey) {
  if (state.remindersOff || state.timer || !state.setupDone || !(state.treasure > 0)) return null
  const hour = now.getHours()
  const slot = [...REMINDER_HOURS].reverse().find((h) => hour >= h)
  if (slot === undefined) return null
  const id = `${dayKey}-${String(slot).padStart(2, '0')}`
  return state.lastReminder === id ? null : id
}
