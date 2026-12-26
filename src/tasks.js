// Categories, tasks, steps and tags, all editable after the first setup (CR-04, CR-07).
// Tags and categories apply at once (they never change minutes); adding, removing or changing a
// task in the editor starts tomorrow, so today's list, the day bonus and the minutes already earned
// never move. A task added from the agenda starts today unless today's bonus is already earned.
import { CATALOG, CATEGORIES, CATEGORY_ALIASES } from './catalog.js'
import { copy } from './copy.js'
import { todayKey } from './date.js'
import { getDay, yesterdayKey } from './day.js'

export const defaultCategories = () =>
  CATEGORIES.map((id) => ({ id, name: copy.setup.categoryShort[id] }))

export function tomorrowKey(key) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + 1)
  return todayKey(d)
}

// The id of the category a catalog task belongs to for this user: the same id, or an older name of
// it (Study became Art), or the first category if she deleted it.
export function categoryFor(categories, wanted) {
  const names = [wanted, ...(CATEGORY_ALIASES[wanted] ?? [])]
  return categories.find((c) => names.includes(c.id))?.id ?? categories[0].id
}

const norm = (t) => ({ ...t, steps: t.steps ?? [], tags: t.tags ?? [] })

// Categories and tags go into effect now; the rest of the plan waits for tomorrow.
function applyMetaNow(state, { categories, tasks }) {
  const planned = new Map(tasks.map((t) => [t.id, t]))
  return {
    ...state,
    categories,
    tasks: state.tasks.map((t) => {
      const p = planned.get(t.id)
      return p ? { ...t, category: p.category, tags: p.tags ?? [] } : t
    }),
  }
}

// Saves an edited plan ({ categories, tasks }). If nothing else changed, there is no pending plan.
export function scheduleTaskChanges(state, plan, key) {
  const now = applyMetaNow(state, plan)
  const same = JSON.stringify(plan.tasks.map(norm)) === JSON.stringify(now.tasks.map(norm))
  return same
    ? { ...now, tasksNext: null, categoriesNext: null, tasksNextFrom: null }
    : { ...now, tasksNext: plan.tasks, categoriesNext: plan.categories, tasksNextFrom: tomorrowKey(key) }
}

// Puts a pending plan in place once its day has come. Tasks it adds start that day; tasks it
// removes are kept in `retired` so the weeks that already happened still count them.
// Returns the same object if not due.
export function applyDueTasks(state, key) {
  if (!state.tasksNext || !state.tasksNextFrom || key < state.tasksNextFrom) return state
  const from = state.tasksNextFrom
  const before = new Set(state.tasks.map((t) => t.id))
  const after = new Set(state.tasksNext.map((t) => t.id))
  return {
    ...state,
    tasks: state.tasksNext.map((t) => (before.has(t.id) ? t : { ...t, from: t.from ?? from })),
    retired: [
      ...(state.retired ?? []),
      ...state.tasks.filter((t) => !after.has(t.id)).map((t) => ({ ...t, until: yesterdayKey(from) })),
    ],
    categories: state.categoriesNext ?? state.categories,
    tasksNext: null,
    categoriesNext: null,
    tasksNextFrom: null,
  }
}

// What the editor starts from: the pending plan if there is one.
export const editableTasks = (state) => state.tasksNext ?? state.tasks
export const editableCategories = (state) => state.categoriesNext ?? state.categories

// A task made from the agenda starts today, unless the day's bonus is already earned: then a new
// task would make a finished day incomplete, so it starts tomorrow.
export const startsToday = (state, key) => !getDay(state, key).bonus

export function addTaskNow(state, task, key) {
  const added = { steps: [], tags: [], custom: true, ...task, from: startsToday(state, key) ? key : tomorrowKey(key) }
  return {
    ...state,
    tasks: [...state.tasks, added],
    ...(state.tasksNext ? { tasksNext: [...state.tasksNext, added] } : {}),
  }
}

// Saved states and copies from before CR-04 had five fixed categories (Messages, Errands) and
// custom tasks without one. Catalog tasks take their new category by id; custom tasks with no
// valid category are left empty and the editor asks for one. Runs only on those old states, so
// it never undoes a category the user chose.
const catalogCategory = Object.fromEntries(CATALOG.map((t) => [t.id, t.category]))

function fixLegacyTask(t) {
  if (t.custom) {
    return t.category === undefined || CATEGORIES.includes(t.category) ? t : { ...t, category: null }
  }
  const cat = catalogCategory[t.id]
  return cat && t.category !== undefined && t.category !== cat ? { ...t, category: cat } : t
}

export function migrateLegacy(state) {
  return {
    ...state,
    categories: defaultCategories(),
    tasks: state.tasks.map(fixLegacyTask),
    ...(state.tasksNext ? { tasksNext: state.tasksNext.map(fixLegacyTask) } : {}),
  }
}
