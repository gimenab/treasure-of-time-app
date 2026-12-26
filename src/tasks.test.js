import { describe, expect, it } from 'vitest'
import { getDay, scheduledTasks, toggleStep, toggleTask } from './day.js'
import { emptyState, parseBackup } from './storage.js'
import {
  applyDueTasks, defaultCategories, editableCategories, editableTasks, migrateLegacy,
  scheduleTaskChanges, tomorrowKey,
} from './tasks.js'

const MON = '2026-12-14'
const TUE = '2026-12-15'
const daily = { type: 'daily', days: [], date: MON }
const water = { id: 'water', title: 'Tomar agua', category: 'health', minutes: 1, custom: false, repeat: daily, steps: [] }
const walk = { id: 'walk', title: 'Caminar 15 min', category: 'health', minutes: 5, custom: false, repeat: daily, steps: [] }
const base = () => ({ ...emptyState(), setupDone: true, tasks: [water] })
// A copy file's text, as parseBackup reads it.
const copyOf = (state) => JSON.stringify({ app: 'treasure-time', exportedOn: MON, state })
const plan = (tasks, categories = defaultCategories()) => ({ categories, tasks })

describe('tomorrowKey', () => {
  it('moves one day, also across a month and a year', () => {
    expect(tomorrowKey('2026-12-14')).toBe('2026-12-15')
    expect(tomorrowKey('2026-11-30')).toBe('2026-12-01')
    expect(tomorrowKey('2026-12-31')).toBe('2027-01-01')
  })
})

describe('plan changes start tomorrow (CR-04)', () => {
  it('today keeps its list; tomorrow has the new one, categories included', () => {
    const cats = [...defaultCategories(), { id: 'cat-x', name: 'Arte' }]
    const s = scheduleTaskChanges(base(), plan([water, walk], cats), MON)
    expect(s.tasksNextFrom).toBe(TUE)
    expect(scheduledTasks(applyDueTasks(s, MON).tasks, MON).map((t) => t.id)).toEqual(['water'])
    expect(applyDueTasks(s, MON).categories).toHaveLength(5) // categories apply at once
    const tomorrow = applyDueTasks(s, TUE)
    expect(scheduledTasks(tomorrow.tasks, TUE).map((t) => t.id)).toEqual(['water', 'walk'])
    expect(tomorrow.categories.map((c) => c.name)).toContain('Arte')
    expect(tomorrow.tasksNext).toBeNull()
    expect(tomorrow.categoriesNext).toBeNull()
  })

  it('removing a task today does not touch the minutes or the bonus already earned', () => {
    let s = toggleTask(base(), MON, 'water') // +1 and the +5 bonus
    expect(s.treasure).toBe(6)
    s = applyDueTasks(scheduleTaskChanges(s, plan([walk]), MON), TUE)
    expect(s.treasure).toBe(6)
    expect(getDay(s, MON).bonus).toBe(true)
    expect(s.tasks.map((t) => t.id)).toEqual(['walk'])
  })

  it('returns the same object when nothing is due, so the app does not re-render', () => {
    const s = base()
    expect(applyDueTasks(s, MON)).toBe(s)
    const pending = scheduleTaskChanges(s, plan([water, walk]), MON)
    expect(applyDueTasks(pending, MON)).toBe(pending)
  })

  it('saving the same plan clears a pending change', () => {
    const pending = scheduleTaskChanges(base(), plan([water, walk]), MON)
    const back = scheduleTaskChanges(pending, plan([water]), MON)
    expect(back.tasksNext).toBeNull()
    expect(back.categoriesNext).toBeNull()
    expect(back.tasksNextFrom).toBeNull()
  })

  it('the editor starts from the pending plan when there is one', () => {
    const pending = scheduleTaskChanges(base(), plan([water, walk], [{ id: 'health', name: 'Cuerpo' }]), MON)
    expect(editableTasks(pending).map((t) => t.id)).toEqual(['water', 'walk'])
    expect(editableCategories(pending)).toEqual([{ id: 'health', name: 'Cuerpo' }])
    expect(editableTasks(base()).map((t) => t.id)).toEqual(['water'])
  })

  it('applies after several days away, not only the day after', () => {
    const s = scheduleTaskChanges(base(), plan([walk]), MON)
    expect(applyDueTasks(s, '2026-12-20').tasks.map((t) => t.id)).toEqual(['walk'])
  })

  it('a pending plan survives a backup and restore', () => {
    const pending = scheduleTaskChanges(base(), plan([water, walk]), '2099-01-01') // not due yet, whatever today is
    const back = parseBackup(copyOf(pending))
    expect(back.tasksNext.map((t) => t.id)).toEqual(['water', 'walk'])
  })
})

describe('steps (CR-04): minutes are earned per task, not per step', () => {
  const cleaning = {
    id: 'clean', title: 'Ordenar el cuarto', category: 'home', minutes: 5, custom: true, repeat: daily,
    steps: [{ id: 's1', title: 'Ropa' }, { id: 's2', title: 'Escritorio' }, { id: 's3', title: 'Piso' }],
  }
  const withSteps = () => ({ ...base(), tasks: [cleaning] })

  it('ticking some steps earns nothing; the last one completes the task', () => {
    let s = toggleStep(withSteps(), MON, 'clean', 's1')
    s = toggleStep(s, MON, 'clean', 's2')
    expect(s.treasure).toBe(0)
    expect(getDay(s, MON).done).toEqual([])
    s = toggleStep(s, MON, 'clean', 's3')
    expect(getDay(s, MON).done).toEqual(['clean'])
    expect(s.treasure).toBe(5 + 5) // task + day bonus
  })

  it('unticking a step of a finished task takes the minutes and the bonus back, never below 0', () => {
    let s = ['s1', 's2', 's3'].reduce((acc, id) => toggleStep(acc, MON, 'clean', id), withSteps())
    s = toggleStep(s, MON, 'clean', 's2')
    expect(getDay(s, MON).done).toEqual([])
    expect(getDay(s, MON).bonus).toBe(false)
    expect(s.treasure).toBe(0)
  })

  it('ticking the task itself ticks every step, and unticking clears them', () => {
    let s = toggleTask(withSteps(), MON, 'clean')
    expect(getDay(s, MON).steps.clean).toEqual(['s1', 's2', 's3'])
    expect(s.treasure).toBe(10)
    s = toggleTask(s, MON, 'clean')
    expect(getDay(s, MON).steps.clean).toEqual([])
    expect(s.treasure).toBe(0)
  })

  it('a task without steps works as before', () => {
    const s = toggleTask(base(), MON, 'water')
    expect(s.treasure).toBe(6)
  })

  it('days saved before steps existed still work', () => {
    const old = { ...withSteps(), days: { [MON]: { done: [], difficult: [], bonus: false } } }
    const s = toggleStep(old, MON, 'clean', 's1')
    expect(getDay(s, MON).steps.clean).toEqual(['s1'])
  })
})

describe('data from before CR-04 is migrated on load', () => {
  const old = (id, category, extra = {}) => ({ id, category, minutes: 3, custom: false, repeat: daily, ...extra })
  const legacyState = (tasks) => {
    const { categories, ...rest } = base() // old states have no `categories`
    void categories
    return { ...rest, tasks }
  }

  it('Messages and Errands tasks go to their new category, by id; the four categories appear', () => {
    const s = migrateLegacy({
      ...legacyState([old('reply', 'messages'), old('call', 'messages'), old('chats', 'messages'),
        old('bill', 'errands'), old('appointment', 'errands'), old('papers', 'errands'),
        old('study', 'work'), old('water', 'health')]),
    })
    expect(s.tasks.map((t) => [t.id, t.category])).toEqual([
      ['reply', 'work'], ['call', 'health'], ['chats', 'home'], ['bill', 'home'],
      ['appointment', 'health'], ['papers', 'home'], ['study', 'art'], ['water', 'health'],
    ])
    expect(s.categories.map((c) => c.name)).toEqual(['Salud', 'Hogar', 'Trabajo', 'Arte'])
  })

  it('old custom tasks (category "custom") are left without one for the editor to ask', () => {
    const s = migrateLegacy(legacyState([old('custom-1', 'custom', { custom: true })]))
    expect(s.tasks[0].category).toBeNull()
  })

  it('does not touch the minutes, the treasure or the days already done', () => {
    const before = { ...legacyState([old('bill', 'errands')]), treasure: 33, days: { [MON]: { done: ['bill'], difficult: [], bonus: true } } }
    const after = migrateLegacy(before)
    expect(after.treasure).toBe(33)
    expect(after.days).toEqual(before.days)
    expect(after.tasks[0].minutes).toBe(3)
  })

  it('a copy made before CR-04 is restored and migrated; a new copy is not remapped', () => {
    const oldCopy = JSON.stringify({ app: 'treasure-time', state: legacyState([old('bill', 'errands')]) })
    const restored = parseBackup(oldCopy)
    expect(restored.tasks[0].category).toBe('home')
    expect(restored.categories).toHaveLength(4)

    // a user who moved "bill" to her own category keeps it after a backup round trip
    const mine = { ...base(), categories: [{ id: 'cat-1', name: 'Mi casa' }], tasks: [old('bill', 'cat-1')] }
    expect(parseBackup(copyOf(mine)).tasks[0].category).toBe('cat-1')
  })
})
