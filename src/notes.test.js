import { describe, expect, it } from 'vitest'
import { addNote, deleteNote, MAX_NOTE, updateNote } from './notes.js'
import { emptyState } from './storage.js'

describe('notes (CR-08)', () => {
  it('adds, newest first, with the text trimmed', () => {
    let s = addNote(emptyState(), { id: 'a', text: '  primera  ', at: 1 })
    s = addNote(s, { id: 'b', text: 'segunda', at: 2 })
    expect(s.notes.map((n) => [n.id, n.text])).toEqual([['b', 'segunda'], ['a', 'primera']])
    expect(s.notes[1].edited).toBeNull()
  })

  it('edits one note and marks when', () => {
    let s = addNote(emptyState(), { id: 'a', text: 'uno', at: 1 })
    s = addNote(s, { id: 'b', text: 'dos', at: 2 })
    s = updateNote(s, 'a', 'uno editado', 9)
    expect(s.notes.find((n) => n.id === 'a')).toMatchObject({ text: 'uno editado', edited: 9, at: 1 })
    expect(s.notes.find((n) => n.id === 'b').text).toBe('dos')
  })

  it('deletes one note and leaves the others', () => {
    let s = addNote(addNote(emptyState(), { id: 'a', text: 'uno', at: 1 }), { id: 'b', text: 'dos', at: 2 })
    s = deleteNote(s, 'a')
    expect(s.notes.map((n) => n.id)).toEqual(['b'])
  })

  it('keeps notes within the size limit and works on a state saved before notes existed', () => {
    const long = 'x'.repeat(MAX_NOTE + 50)
    expect(addNote(emptyState(), { id: 'a', text: long, at: 1 }).notes[0].text).toHaveLength(MAX_NOTE)
    const { notes, ...old } = emptyState()
    void notes
    expect(addNote(old, { id: 'a', text: 'hola', at: 1 }).notes).toHaveLength(1)
    expect(deleteNote(old, 'zzz').notes).toEqual([])
  })
})
