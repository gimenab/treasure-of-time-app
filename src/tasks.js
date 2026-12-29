// Categories, tasks, steps and tags, all editable after the first setup (CR-04, CR-07, CR-11).
// Every change shows at once, and the minutes already earned are never touched.
import { CATALOG, CATEGORIES, CATEGORY_ALIASES } from './catalog.js'
import { copy } from './copy.js'
import { todayKey } from './date.js'
import { yesterdayKey } from './day.js'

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

// Saves an edited plan ({ categories, tasks }) and puts it to work at once (CR-11): what you change in
// a task shows today. Tasks it adds start today; tasks it removes are kept in `retired`, ending
// yesterday, so the weeks that already happened still count the days they were there. Minutes
// already earned are not touched. Any plan left pending by an older version is replaced.
export function applyTaskChanges(state, { categories, tasks }, key) {
  const before = new Set(state.tasks.map((t) => t.id))
  const after = new Set(tasks.map((t) => t.id))
  return {
    ...state,
    categories,
    tasks: tasks.map((t) => (before.has(t.id) ? t : { ...t, from: t.from ?? key })),
    retired: [
      ...(state.retired ?? []),
      ...state.tasks.filter((t) => !after.has(t.id)).map((t) => ({ ...t, until: yesterdayKey(key) })),
    ],
    tasksNext: null,
    categoriesNext: null,
    tasksNextFrom: null,
  }
}

// A plan an older version left pending (it used to start the next day) is put in place once its day
// has come. Returns the same object if not due.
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

// A task made from the agenda starts today.
export function addTaskNow(state, task, key) {
  const added = { steps: [], tags: [], custom: true, ...task, from: key }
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
