// Catalog of predefined tasks (10 confirmed by the founder 2026-11-16; messages and errands
// added by her 2026-11-20, CR-03). CR-04 (2026-12-17, from the UAT): four categories, Messages
// and Errands removed, Study added. Task ids do not change, so saved tasks keep working.
// Values follow the brief's examples, max +15. Titles live in copy.js.
export const CATEGORIES = ['health', 'home', 'work', 'study']

export const CATALOG = [
  { id: 'water', category: 'health', minutes: 1 },
  { id: 'meds', category: 'health', minutes: 1 },
  { id: 'pause', category: 'health', minutes: 2 },
  { id: 'walk', category: 'health', minutes: 5 },
  { id: 'appointment', category: 'health', minutes: 3 },
  { id: 'call', category: 'health', minutes: 3 },
  { id: 'bed', category: 'home', minutes: 1 },
  { id: 'dishes', category: 'home', minutes: 2 },
  { id: 'cook', category: 'home', minutes: 5 },
  { id: 'bill', category: 'home', minutes: 3 },
  { id: 'papers', category: 'home', minutes: 5 },
  { id: 'chats', category: 'home', minutes: 5 },
  { id: 'reply', category: 'work', minutes: 1 },
  { id: 'pending', category: 'work', minutes: 3 },
  { id: 'focus', category: 'work', minutes: 10 },
  { id: 'read', category: 'study', minutes: 3 },
  { id: 'review', category: 'study', minutes: 5 },
  { id: 'study', category: 'study', minutes: 10 },
]

// Values a task can take when created or edited: the scale of the catalog (CR-04, every task is editable).
export const TASK_MINUTES = [1, 2, 3, 5, 10]
// Values a new custom task offers on the first visit (SOW v3.5).
export const CUSTOM_MINUTES = [1, 3, 5, 10]

// Scale 2 (founder, 2026-11-19): earning was too easy with simple tasks, so every value went
// down. Custom tasks made with scale 1 move only if their value no longer exists.
export const SCALE = 2
export const OLD_CUSTOM_MINUTES = { 2: 1, 15: 10 }
