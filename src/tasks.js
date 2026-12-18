// Categories, tasks and steps, all editable after the first setup (CR-04, from the UAT-01 finding
// and the founder's request: category > task > subtask, edit everything). A change starts
// tomorrow, so today's list, the day bonus and the minutes already earned never move.
import { CATALOG, CATEGORIES } from './catalog.js'
import { copy } from './copy.js'
import { todayKey } from './date.js'

export const defaultCategories = () =>
  CATEGORIES.map((id) => ({ id, name: copy.setup.categoryShort[id] }))

export function tomorrowKey(key) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + 1)
  return todayKey(d)
}

// Saves an edited plan ({ categories, tasks }) as pending. If nothing changed, it clears any
// pending change.
export function scheduleTaskChanges(state, { categories, tasks }, key) {
  const same =
    JSON.stringify(tasks) === JSON.stringify(state.tasks) &&
    JSON.stringify(categories) === JSON.stringify(state.categories)
  return same
    ? { ...state, tasksNext: null, categoriesNext: null, tasksNextFrom: null }
    : { ...state, tasksNext: tasks, categoriesNext: categories, tasksNextFrom: tomorrowKey(key) }
}

// Puts a pending plan in place once its day has come. Returns the same object if not due.
export function applyDueTasks(state, key) {
  if (!state.tasksNext || !state.tasksNextFrom || key < state.tasksNextFrom) return state
  return {
    ...state,
    tasks: state.tasksNext,
    categories: state.categoriesNext ?? state.categories,
    tasksNext: null,
    categoriesNext: null,
    tasksNextFrom: null,
  }
}

// What the editor starts from: the pending plan if there is one.
export const editableTasks = (state) => state.tasksNext ?? state.tasks
export const editableCategories = (state) => state.categoriesNext ?? state.categories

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
