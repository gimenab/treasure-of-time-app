import { describe, expect, it } from 'vitest'
import { dueReminder } from './reminders.js'

const base = { setupDone: true, treasure: 12, timer: null, remindersOff: false, lastReminder: null }
const at = (h) => new Date(`2026-12-21T${String(h).padStart(2, '0')}:30:00`)
const DAY = '2026-12-21'

describe('reminders at 8 and 20', () => {
  it('nothing before 8:00', () => expect(dueReminder(base, at(7), DAY)).toBeNull())
  it('the morning one from 8:00 to 19:59', () => {
    expect(dueReminder(base, at(8), DAY)).toBe('2026-12-21-08')
    expect(dueReminder(base, at(19), DAY)).toBe('2026-12-21-08')
  })
  it('the evening one from 20:00', () => expect(dueReminder(base, at(21), DAY)).toBe('2026-12-21-20'))
  it('each one only once', () => {
    expect(dueReminder({ ...base, lastReminder: '2026-12-21-08' }, at(10), DAY)).toBeNull()
    expect(dueReminder({ ...base, lastReminder: '2026-12-21-08' }, at(20), DAY)).toBe('2026-12-21-20')
    expect(dueReminder({ ...base, lastReminder: '2026-12-20-20' }, at(9), DAY)).toBe('2026-12-21-08')
  })
  it('only when there are minutes to take, no timer running, and not turned off', () => {
    expect(dueReminder({ ...base, treasure: 0 }, at(9), DAY)).toBeNull()
    expect(dueReminder({ ...base, timer: { minutes: 5 } }, at(9), DAY)).toBeNull()
    expect(dueReminder({ ...base, remindersOff: true }, at(9), DAY)).toBeNull()
    expect(dueReminder({ ...base, setupDone: false }, at(9), DAY)).toBeNull()
  })
})
