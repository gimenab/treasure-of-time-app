import { describe, expect, it } from 'vitest'
import { toggleStep, toggleTask } from './day.js'
import { dayProgressByCategory, levelOf, taskProgress, toPercent } from './progress.js'
import { emptyState } from './storage.js'
import { defaultCategories } from './tasks.js'

const KEY = '2026-12-21'
const daily = { type: 'daily', days: [], date: '2026-12-01' }
const task = (id, category, steps = []) => ({
  id, title: id, category, minutes: 3, custom: false, repeat: daily,
  steps: steps.map((s) => ({ id: s, title: s })),
})
const state = (tasks) => ({ ...emptyState(), setupDone: true, tasks, categories: defaultCategories() })
const day = (s) => s.days?.[KEY] ?? { done: [], difficult: [], bonus: false, steps: {} }
const by = (s) => Object.fromEntries(dayProgressByCategory(s, { done: [], difficult: [], bonus: false, steps: {}, ...s.days?.[KEY] }, KEY).map((x) => [x.category.id, x]))

describe('levels', () => {
  it('0 is black, 1 to 49 red, 50 to 74 one grey icon, 75 to 99 two, 100 full', () => {
    expect([0, 1, 49, 50, 51, 74, 75, 99, 100].map(levelOf)).toEqual(
      ['zero', 'low', 'low', 'half', 'half', 'half', 'high', 'high', 'full'],
    )
  })
  it('only a finished category reaches 100%: 99.6% shows 99', () => {
    expect(toPercent(0.996)).toBe(99)
    expect(toPercent(1)).toBe(100)
    expect(toPercent(2 / 3)).toBe(66)
    expect(toPercent(0.29)).toBe(29) // not 28 because of float error
  })
})

describe('progress of a task with steps', () => {
  it('a task with 4 steps and 2 ticked is 50%', () => {
    let s = state([task('clean', 'home', ['a', 'b', 'c', 'd'])])
    s = toggleStep(s, KEY, 'clean', 'a')
    s = toggleStep(s, KEY, 'clean', 'b')
    expect(taskProgress(s.tasks[0], day(s))).toBe(0.5)
    expect(by(s).home.percent).toBe(50)
    expect(by(s).home.level).toBe('half')
  })

  it('a finished task is 100% and a task without steps is 0 or 100', () => {
    let s = state([task('water', 'health')])
    expect(by(s).health.percent).toBe(0)
    expect(by(s).health.level).toBe('zero')
    s = toggleTask(s, KEY, 'water')
    expect(by(s).health.percent).toBe(100)
    expect(by(s).health.level).toBe('full')
  })

  it('ticking the last step finishes the task: 100%; unticking one goes back down', () => {
    let s = state([task('clean', 'home', ['a', 'b'])])
    s = toggleStep(toggleStep(s, KEY, 'clean', 'a'), KEY, 'clean', 'b')
    expect(by(s).home.percent).toBe(100)
    s = toggleStep(s, KEY, 'clean', 'b')
    expect(by(s).home.percent).toBe(50)
  })
})

describe('progress of a category', () => {
  it('is the average of its tasks: one done, one with 1 of 4 steps, one untouched', () => {
    let s = state([task('a', 'work'), task('b', 'work', ['1', '2', '3', '4']), task('c', 'work')])
    s = toggleTask(s, KEY, 'a')
    s = toggleStep(s, KEY, 'b', '1')
    expect(by(s).work.percent).toBe(41) // (1 + 0.25 + 0) / 3 = 41.6
    expect(by(s).work.level).toBe('low')
  })

  it('two thirds of the tasks is 66%: two icons? no, one: it is under 75', () => {
    let s = state([task('a', 'study'), task('b', 'study'), task('c', 'study')])
    s = toggleTask(toggleTask(s, KEY, 'a'), KEY, 'b')
    expect(by(s).study.percent).toBe(66)
    expect(by(s).study.level).toBe('half')
  })

  it('3 of 4 tasks is 75%: two grey icons', () => {
    let s = state([task('a', 'health'), task('b', 'health'), task('c', 'health'), task('d', 'health')])
    s = ['a', 'b', 'c'].reduce((acc, id) => toggleTask(acc, KEY, id), s)
    expect(by(s).health.percent).toBe(75)
    expect(by(s).health.level).toBe('high')
  })

  it('categories without tasks today are left out, and each category counts only its own tasks', () => {
    let s = state([task('a', 'health'), task('b', 'home')])
    s = toggleTask(s, KEY, 'a')
    expect(Object.keys(by(s))).toEqual(['health', 'home'])
    expect(by(s).health.percent).toBe(100)
    expect(by(s).home.percent).toBe(0)
  })

  it('a task not scheduled today does not count', () => {
    const sunday = { type: 'days', days: [0], date: '2026-12-01' } // 2026-12-21 is a Monday
    const s = state([task('a', 'health'), { ...task('b', 'health'), repeat: sunday }])
    expect(by(s).health.tasks).toBe(1)
  })

  it('custom categories are included, and a task with no valid category is not counted', () => {
    const s = { ...state([task('a', 'cat-x'), task('b', null)]), categories: [...defaultCategories(), { id: 'cat-x', name: 'Arte' }] }
    expect(Object.keys(by(s))).toEqual(['cat-x'])
  })

  it('does not change the minutes: they are still earned per finished task', () => {
    let s = state([task('clean', 'home', ['a', 'b'])])
    s = toggleStep(s, KEY, 'clean', 'a')
    expect(s.treasure).toBe(0)
  })
})
