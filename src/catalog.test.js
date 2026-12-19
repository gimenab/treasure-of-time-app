import { describe, expect, it } from 'vitest'
import { CATALOG, CATEGORIES, CUSTOM_MINUTES, TASK_MINUTES } from './catalog.js'
import { copy } from './copy.js'

describe('catalog (CR-04)', () => {
  it('has the four categories, in order', () => {
    expect(CATEGORIES).toEqual(['health', 'home', 'work', 'study'])
  })

  it('every task has a valid category, a title and a value within the scale', () => {
    const max = Math.max(...CUSTOM_MINUTES)
    for (const task of CATALOG) {
      expect(CATEGORIES).toContain(task.category)
      expect(copy.tasks[task.id]).toBeTruthy()
      expect(task.minutes).toBeGreaterThanOrEqual(1)
      expect(task.minutes).toBeLessThanOrEqual(max)
    }
  })

  it('ids are unique and every category has tasks and a label', () => {
    expect(new Set(CATALOG.map((t) => t.id)).size).toBe(CATALOG.length)
    for (const cat of CATEGORIES) {
      expect(CATALOG.some((t) => t.category === cat)).toBe(true)
      expect(copy.setup.categories[cat]).toBeTruthy()
      expect(copy.setup.categoryShort[cat]).toBeTruthy()
    }
  })

  it('keeps the 16 tasks from before and adds two for Study', () => {
    const before = ['water','meds','pause','walk','bed','dishes','cook','pending','focus','study','reply','call','chats','bill','appointment','papers']
    for (const id of before) expect(CATALOG.some((t) => t.id === id)).toBe(true)
    expect(CATALOG).toHaveLength(18)
    expect(CATALOG.filter((t) => t.category === 'study').map((t) => t.id)).toEqual(['read', 'review', 'study'])
  })

  it('every catalog value is on the scale the editor offers', () => {
    for (const task of CATALOG) expect(TASK_MINUTES).toContain(task.minutes)
    for (const m of CUSTOM_MINUTES) expect(TASK_MINUTES).toContain(m)
  })
})
