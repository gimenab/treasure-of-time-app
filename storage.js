/* // Everything is saved in this browser only (SOW v3, C-21). No server.
import { CATALOG, OLD_CUSTOM_MINUTES, SCALE } from './catalog.js'
import { todayKey } from './date.js'
import { applyDueTasks, defaultCategories, migrateLegacy } from './tasks.js'
import { closeWeeks } from './weeks.js'

const KEY = 'treasure-time:v1'

export function emptyState() {
  return {
    version: 1,
    scale: SCALE, // minute values in use (catalog.js)
    setupDone: false,
    noticeSeen: false,
    tasks: [], // { id, title, category (a category id), minutes, custom, repeat: { type, days, date }, steps: [{ id, title }] }
    categories: defaultCategories(), // [{ id, name }], editable (CR-04)
    tasksNext: null, // edited plan that starts on tasksNextFrom (CR-04)
    categoriesNext: null,
    tasksNextFrom: null, // "YYYY-MM-DD"
    retired: [], // tasks that were removed: { ...task, until } so past weeks still count them (CR-07)
    weeks: {}, // finished weeks, saved as they were: "YYYY-MM-DD" (Monday) -> summary (CR-07)
    notes: [], // { id, text, at, edited } free notes, kept with the weeks (CR-08)
    lastReminder: null, // "YYYY-MM-DD-08" or "YYYY-MM-DD-20": the last reminder shown (CR-07)
    remindersOff: false,
    treasure: 0, // minutes earned and not yet used
    minutesLived: 0, // only grows (B-10)
    timer: null, // { minutes, endsAt, leftMs, finished, used } while taking time (B-09)
    moments: [], // { id, day, at, minutes, note, photo, wildcard } registered moments, for the feed (B-10, B-11)
    pending: [], // { id, day, minutes, wildcard } time used and not registered yet (row 22)
    wildcard: { held: true, tasksSince: 0 }, // S-01: at most 1, the next after 3 tasks
    closedCards: {}, // card id -> day it was closed (B-07)
    days: {}, // "YYYY-MM-DD" -> { done: [taskId], difficult: [{ id, title, done }], bonus }
  }
}

// Brings a saved state up to date. States saved before CR-04 have no `categories`: they get the
// four default ones and their tasks move over. Then any task change whose day has come applies.
function hydrate(raw) {
  const legacy = !Array.isArray(raw.categories)
  const state = toCurrentScale({ ...emptyState(), scale: 1, ...raw })
  const key = todayKey()
  return closeWeeks(applyDueTasks(legacy ? migrateLegacy(state) : state, key), key)
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    return hydrate(JSON.parse(raw))
  } catch {
    return emptyState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

// Export, restore and delete (B-08, C-22). The copy is the whole state as a JSON file.
export const BACKUP_APP = 'treasure-time'

export function backupFile(state, dayKey) {
  const json = JSON.stringify({ app: BACKUP_APP, exportedOn: dayKey, state }, null, 2)
  return { name: `tu-tesoro-${dayKey}.json`, blob: new Blob([json], { type: 'application/json' }) }
}

// Returns the state inside a copy, or null if the file is not a valid copy of this app.
export function parseBackup(text) {
  try {
    const { app, state } = JSON.parse(text)
    const valid =
      app === BACKUP_APP &&
      state?.version === 1 &&
      Array.isArray(state.tasks) &&
      Number.isFinite(state.treasure) &&
      typeof state.days === 'object'
    return valid ? hydrate(state) : null
  } catch {
    return null
  }
}

// Safari on iPhone can clear site data after ~7 days unused; a home-screen app is exempt.
export function needsIphoneTip() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  return ios && !window.navigator.standalone
}

// Saved states and copies from scale 1 move their tasks to the new values. Minutes already in
// "Your treasure" stay: they were earned with the old rules (founder, 2026-11-19).
export function toCurrentScale(state) {
  if (state.scale === SCALE) return state
  const catalog = Object.fromEntries(CATALOG.map((t) => [t.id, t.minutes]))
  const tasks = state.tasks.map((t) => {
    const minutes = t.custom ? (OLD_CUSTOM_MINUTES[t.minutes] ?? t.minutes) : (catalog[t.id] ?? t.minutes)
    return { ...t, minutes }
  })
  return { ...state, scale: SCALE, tasks }
}
*/ 

// Everything is saved in this browser only (SOW v3, C-21). No server.
import { CATALOG, OLD_CUSTOM_MINUTES, SCALE } from './catalog.js'
import { todayKey } from './date.js'
import { applyDueTasks, defaultCategories, migrateLegacy } from './tasks.js'
import { closeWeeks } from './weeks.js'

const KEY = 'treasure-time:v1'

export function emptyState() {
  return {
    version: 1,
    scale: SCALE, // minute values in use (catalog.js)
    setupDone: false,
    noticeSeen: false,
    tasks: [], // { id, title, category (a category id), minutes, custom, repeat: { type, days, date }, steps: [{ id, title }] }
    categories: defaultCategories(), // [{ id, name }], editable (CR-04)
    tasksNext: null, // edited plan that starts on tasksNextFrom (CR-04)
    categoriesNext: null,
    tasksNextFrom: null, // "YYYY-MM-DD"
    retired: [], // tasks that were removed: { ...task, until } so past weeks still count them (CR-07)
    weeks: {}, // finished weeks, saved as they were: "YYYY-MM-DD" (Monday) -> summary (CR-07)
    notes: [], // { id, text, at, edited } free notes, kept with the weeks (CR-08)
    lastReminder: null, // "YYYY-MM-DD-08" or "YYYY-MM-DD-20": the last reminder shown (CR-07)
    remindersOff: false,
    treasure: 0, // minutes earned and not yet used
    minutesLived: 0, // only grows (B-10)
    timer: null, // { minutes, endsAt, leftMs, finished, used } while taking time (B-09)
    moments: [], // { id, day, at, minutes, note, photo, wildcard } registered moments, for the feed (B-10, B-11)
    pending: [], // { id, day, minutes, wildcard } time used and not registered yet (row 22)
    wildcard: { held: true, tasksSince: 0 }, // S-01: at most 1, the next after 3 tasks
    closedCards: {}, // card id -> day it was closed (B-07)
    days: {}, // "YYYY-MM-DD" -> { done: [taskId], difficult: [{ id, title, done }], bonus }
  }
}

// Brings a saved state up to date. States saved before CR-04 have no `categories`: they get the
// four default ones and their tasks move over. Then any task change whose day has come applies.
function hydrate(raw) {
  const legacy = !Array.isArray(raw.categories)
  const state = toCurrentScale({ ...emptyState(), scale: 1, ...raw })
  const key = todayKey()
  return closeWeeks(applyDueTasks(legacy ? migrateLegacy(state) : state, key), key)
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    return hydrate(JSON.parse(raw))
  } catch {
    return emptyState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

// Export, restore and delete (B-08, C-22). The copy is the whole state as a JSON file.
export const BACKUP_APP = 'treasure-time'

export function backupFile(state, dayKey) {
  const json = JSON.stringify({ app: BACKUP_APP, exportedOn: dayKey, state }, null, 2)
  return { name: `tu-tesoro-${dayKey}.json`, blob: new Blob([json], { type: 'application/json' }) }
}

// Returns the state inside a copy, or null if the file is not a valid copy of this app.
export function parseBackup(text) {
  try {
    const { app, state } = JSON.parse(text)
    const valid =
      app === BACKUP_APP &&
      state?.version === 1 &&
      Array.isArray(state.tasks) &&
      Number.isFinite(state.treasure) &&
      typeof state.days === 'object'
    return valid ? hydrate(state) : null
  } catch {
    return null
  }
}

// Safari on iPhone can clear site data after ~7 days unused; a home-screen app is exempt.
export function needsIphoneTip() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  return ios && !window.navigator.standalone
}

// Saved states and copies from scale 1 move their tasks to the new values. Minutes already in
// "Your treasure" stay: they were earned with the old rules (founder, 2026-11-19).
export function toCurrentScale(state) {
  if (state.scale === SCALE) return state
  const catalog = Object.fromEntries(CATALOG.map((t) => [t.id, t.minutes]))
  const tasks = state.tasks.map((t) => {
    const minutes = t.custom ? (OLD_CUSTOM_MINUTES[t.minutes] ?? t.minutes) : (catalog[t.id] ?? t.minutes)
    return { ...t, minutes }
  })
  return { ...state, scale: SCALE, tasks }
}

