// Notes (CR-08): free text she can add, edit and delete, kept with the weeks. Newest first.
export const MAX_NOTE = 2000

export const addNote = (state, { id, text, at }) => ({
  ...state,
  notes: [{ id, text: text.trim().slice(0, MAX_NOTE), at, edited: null }, ...(state.notes ?? [])],
})

export const updateNote = (state, id, text, at) => ({
  ...state,
  notes: (state.notes ?? []).map((n) => (n.id === id ? { ...n, text: text.trim().slice(0, MAX_NOTE), edited: at } : n)),
})

export const deleteNote = (state, id) => ({ ...state, notes: (state.notes ?? []).filter((n) => n.id !== id) })
