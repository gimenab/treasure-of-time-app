import { describe, expect, it } from 'vitest'
import { getDay, scheduledTasks, toggleStep, toggleTask } from './day.js'
import { emptyState, parseBackup } from './storage.js'
import {
  applyDueTasks, applyTaskChanges, defaultCategories, editableCategories, editableTasks, migrateLegacy,
  tomorrowKey,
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

describe('task changes show at once (CR-11)', () => {
  it('a new task and a new category are there today, and the new task starts today', () => {
    const cats = [...defaultCategories(), { id: 'cat-x', name: 'Arte' }]
    const s = applyTaskChanges(base(), plan([water, { ...walk, category: 'cat-x' }], cats), MON)
    expect(scheduledTasks(s.tasks, MON).map((t) => t.id)).toEqual(['water', 'walk'])
    expect(s.tasks[1].from).toBe(MON)
    expect(s.categories.map((c) => c.name)).toContain('Arte')
    expect(s.tasksNext).toBeNull()
  })

  it('every kind of change shows today: name, minutes, repeat, steps, tags and area', () => {
    const edited = { ...water, title: 'Dos vasos', minutes: 5, category: 'home', tags: ['gold'], steps: [{ id: 's1', title: 'Llenar' }], repeat: { type: 'days', days: [1], date: MON } } // MON is weekday 1
    const s = applyTaskChanges(base(), plan([edited]), MON)
    const [t] = scheduledTasks(s.tasks, MON)
    expect(t).toMatchObject({ title: 'Dos vasos', minutes: 5, category: 'home', tags: ['gold'] })
    expect(t.steps).toHaveLength(1)
    // and the new repeat is in force: the task is not there on a Tuesday
    expect(scheduledTasks(s.tasks, TUE)).toEqual([])
  })

  it('a removed task is gone today and is kept for the days it was there', () => {
    const s = applyTaskChanges(base(), plan([walk]), TUE)
    expect(scheduledTasks(s.tasks, TUE).map((t) => t.id)).toEqual(['walk'])
    expect(s.retired).toHaveLength(1)
    expect(s.retired[0]).toMatchObject({ id: 'water', until: MON })
  })

  it('removing a task does not touch the minutes or the bonus already earned', () => {
    let s = toggleTask(base(), MON, 'water') // +1 and the +5 bonus
    expect(s.treasure).toBe(6)
    s = applyTaskChanges(s, plan([walk]), MON)
    expect(s.treasure).toBe(6)
    expect(getDay(s, MON).bonus).toBe(true)
  })

  it('undoing a task gives back what was paid for it, even if its value was edited meanwhile', () => {
    let s = { ...base(), tasks: [{ ...water, minutes: 3 }, walk] }
    s = toggleTask(s, MON, 'water') // +3
    expect(s.treasure).toBe(3)
    s = applyTaskChanges(s, plan([{ ...water, minutes: 10 }, walk]), MON) // now worth 10
    s = toggleTask(s, MON, 'water') // undo: back 3, not 10
    expect(s.treasure).toBe(0)
    s = toggleTask(s, MON, 'water') // do it again: now pays 10
    expect(s.treasure).toBe(10)
  })

  it('a task added after the day bonus was earned does not take the bonus away', () => {
    let s = toggleTask(base(), MON, 'water')
    expect(s.treasure).toBe(6)
    s = applyTaskChanges(s, plan([water, walk]), MON)
    expect(s.treasure).toBe(6)
    s = toggleTask(s, MON, 'walk') // doing the new one too
    expect(s.treasure).toBe(6 + 5) // +5 of the task; the bonus stays, it is not given twice
  })

  it('saving replaces a plan an older version left pending', () => {
    const old = { ...base(), tasksNext: [water, walk], tasksNextFrom: TUE }
    const s = applyTaskChanges(old, plan([water]), MON)
    expect(s.tasksNext).toBeNull()
    expect(s.tasksNextFrom).toBeNull()
    expect(s.tasks.map((t) => t.id)).toEqual(['water'])
  })

  it('a pending plan from an older version still starts on its day, and the editor starts from it', () => {
    const old = { ...base(), tasksNext: [water, walk], categoriesNext: [{ id: 'health', name: 'Cuerpo' }], tasksNextFrom: TUE }
    expect(editableTasks(old).map((t) => t.id)).toEqual(['water', 'walk'])
    expect(editableCategories(old)).toEqual([{ id: 'health', name: 'Cuerpo' }])
    expect(applyDueTasks(old, MON)).toBe(old)
    expect(applyDueTasks(old, '2026-12-20').tasks.map((t) => t.id)).toEqual(['water', 'walk'])
  })

  it('a pending plan survives a backup and restore', () => {
    const pending = { ...base(), tasksNext: [water, walk], tasksNextFrom: '2099-01-01' }
    expect(parseBackup(copyOf(pending)).tasksNext.map((t) => t.id)).toEqual(['water', 'walk'])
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
