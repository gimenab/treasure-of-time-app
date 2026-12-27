import { describe, expect, it } from 'vitest'
import { toggleStep, toggleTask } from './day.js'
import { emptyState } from './storage.js'
import { addTaskNow, applyDueTasks, defaultCategories, scheduleTaskChanges, startsToday } from './tasks.js'
import { addDays, closeWeeks, mondayOf, weekKeys, weekSummary, weeksList } from './weeks.js'

const MON = '2026-12-14' // a Monday
const TUE = '2026-12-15'
const WED = '2026-12-16'
const NEXT_MON = '2026-12-21'
const daily = { type: 'daily', days: [], date: '2026-12-01' }
const task = (id, category, extra = {}) => ({ id, title: id, category, minutes: 3, custom: false, repeat: daily, steps: [], tags: [], ...extra })
const state = (tasks) => ({ ...emptyState(), setupDone: true, tasks, categories: defaultCategories() })
const area = (s, id) => s.areas.find((a) => a.id === id).percent
const tag = (s, id) => s.tags.find((a) => a.id === id).percent

describe('week dates', () => {
  it('a week runs Monday to Sunday', () => {
    expect(mondayOf('2026-12-14')).toBe('2026-12-14')
    expect(mondayOf('2026-12-20')).toBe('2026-12-14') // Sunday
    expect(mondayOf('2026-12-21')).toBe('2026-12-21')
    expect(weekKeys(MON)).toHaveLength(7)
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('weekly percentages by area and by tag', () => {
  it('averages every task scheduled in the week so far', () => {
    let s = state([task('a', 'health', { tags: ['gold'] }), task('b', 'work', { tags: ['gold', 'agenda'] })])
    s = toggleTask(s, MON, 'a') // Monday: a done, b not
    s = toggleTask(s, TUE, 'a')
    s = toggleTask(s, TUE, 'b') // Tuesday: both done
    const w = weekSummary(s, MON, TUE) // Monday and Tuesday so far
    expect(w.tasksTotal).toBe(4)
    expect(w.tasksDone).toBe(3)
    expect(w.percent).toBe(75)
    expect(area(w, 'health')).toBe(100)
    expect(area(w, 'work')).toBe(50)
    expect(tag(w, 'gold')).toBe(75)
    expect(tag(w, 'agenda')).toBe(50)
    expect(tag(w, 'crown')).toBeNull() // no tagged tasks
    expect(area(w, 'home')).toBeNull() // no tasks in the area
  })

  it('a task with steps counts the share of ticked steps', () => {
    let s = state([task('clean', 'home', { tags: ['crown'], steps: [{ id: 'a', title: 'a' }, { id: 'b', title: 'b' }, { id: 'c', title: 'c' }, { id: 'd', title: 'd' }] })])
    s = toggleStep(toggleStep(s, MON, 'clean', 'a'), MON, 'clean', 'b')
    const w = weekSummary(s, MON, MON)
    expect(area(w, 'home')).toBe(50)
    expect(tag(w, 'crown')).toBe(50)
  })

  it('a tag put on an existing task counts for the whole week at once', () => {
    let s = state([task('a', 'health')])
    s = toggleTask(s, MON, 'a')
    expect(tag(weekSummary(s, MON, WED), 'gold')).toBeNull()
    const plan = { categories: s.categories, tasks: s.tasks.map((t) => ({ ...t, tags: ['gold'] })) }
    s = scheduleTaskChanges(s, plan, WED)
    expect(tag(weekSummary(s, MON, WED), 'gold')).toBe(33) // done Monday only, of three days
    expect(s.tasksNext).toBeNull() // nothing else changed: no pending plan
  })

  it('a task that starts on Wednesday does not count Monday and Tuesday as missed', () => {
    let s = state([task('a', 'health')])
    s = addTaskNow(s, task('b', 'health', { custom: true }), WED)
    expect(s.tasks[1].from).toBe(WED)
    const w = weekSummary(s, MON, WED)
    expect(w.tasksTotal).toBe(3 + 1) // a on 3 days, b on Wednesday
  })

  it('a removed task keeps counting for the days it was there', () => {
    let s = state([task('a', 'health'), task('b', 'work')])
    s = toggleTask(s, MON, 'b')
    s = scheduleTaskChanges(s, { categories: s.categories, tasks: [s.tasks[0]] }, TUE)
    s = applyDueTasks(s, WED)
    expect(s.tasks.map((t) => t.id)).toEqual(['a'])
    expect(s.retired[0]).toMatchObject({ id: 'b', until: TUE })
    const w = weekSummary(s, MON, WED)
    expect(area(w, 'work')).toBe(50) // Monday done, Tuesday missed, gone from Wednesday
  })
})

describe('adding a task from the agenda', () => {
  it('starts today if the bonus is not earned yet, and tomorrow if it is', () => {
    const s = state([task('a', 'health')])
    expect(startsToday(s, MON)).toBe(true)
    expect(addTaskNow(s, task('n', 'work'), MON).tasks[1].from).toBe(MON)
    const done = toggleTask(s, MON, 'a') // the only task: the day bonus is earned
    expect(startsToday(done, MON)).toBe(false)
    expect(addTaskNow(done, task('n', 'work'), MON).tasks[1].from).toBe(TUE)
  })

  it('also goes into a pending plan, so applying it later does not lose the task', () => {
    let s = state([task('a', 'health')])
    s = scheduleTaskChanges(s, { categories: s.categories, tasks: [task('a', 'health'), task('x', 'home')] }, MON)
    s = addTaskNow(s, task('n', 'work'), MON)
    s = applyDueTasks(s, TUE)
    expect(s.tasks.map((t) => t.id)).toEqual(['a', 'x', 'n'])
  })
})

describe('finished weeks are saved as they were', () => {
  it('saves last week once the new one starts and does not change it afterwards', () => {
    let s = state([task('a', 'health', { tags: ['gold'], from: MON })])
    s = ['2026-12-14', '2026-12-15', '2026-12-16'].reduce((acc, d) => toggleTask(acc, d, 'a'), s)
    expect(closeWeeks(s, '2026-12-20').weeks).toEqual({}) // still the same week
    const closed = closeWeeks(s, NEXT_MON)
    expect(closed.weeks[MON]).toMatchObject({ start: MON, end: '2026-12-20', tasksDone: 3, tasksTotal: 7 })
    expect(closed.weeks[MON].percent).toBe(42)
    expect(closeWeeks(closed, NEXT_MON)).toBe(closed) // nothing new to save
    // deleting the task later does not rewrite the saved week
    const edited = { ...closed, tasks: [], retired: [] }
    expect(closeWeeks(edited, NEXT_MON).weeks[MON].tasksTotal).toBe(7)
  })

  it('lists this week first, then the saved ones newest first', () => {
    const s = { ...state([task('a', 'health', { from: '2026-12-01' })]), weeks: { '2026-12-07': { start: '2026-12-07' }, '2026-12-14': { start: '2026-12-14' } } }
    const list = weeksList(s, '2026-12-23')
    expect(list.map((w) => w.start)).toEqual(['2026-12-21', '2026-12-14', '2026-12-07'])
    expect(list[0].current).toBe(true)
  })
})
