import { useState } from 'react'
import { BackIcon, PencilIcon, TrashIcon } from './ActionIcons.jsx'
import { copy } from './copy.js'
import { formatDate, todayKey } from './date.js'
import Modal from './Modal.jsx'
import { addNote, deleteNote, MAX_NOTE, updateNote } from './notes.js'
import { addDays, mondayOf } from './weeks.js'

const t = copy.notes

// Notes she can add, edit and delete (CR-08). Each one shows the week it belongs to.
export default function Notes({ state, setState }) {
  const [editing, setEditing] = useState(null) // { id?, text }
  const [deleting, setDeleting] = useState(null) // a note
  const notes = [...(state.notes ?? [])].sort((a, b) => b.at - a.at)

  const save = () => {
    const text = editing.text.trim()
    if (!text) return
    const at = Date.now()
    setState((s) =>
      editing.id
        ? updateNote(s, editing.id, text, at)
        : addNote(s, { id: `note-${at.toString(36)}${Math.random().toString(36).slice(2, 5)}`, text, at }),
    )
    setEditing(null)
  }

  return (
    <div>
      <button onClick={() => setEditing({ text: '' })} className="mt-4 text-sm font-medium text-accent underline">
        + {t.add}
      </button>

      {notes.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{t.empty}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {notes.map((n) => {
            const key = todayKey(new Date(n.at))
            const monday = mondayOf(key)
            return (
              <li key={n.id} className="rounded-2xl bg-card p-4 shadow-sm">
                <p className="whitespace-pre-wrap break-words">{n.text}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <span className="min-w-0 flex-1">
                    {formatDate(key)} · {t.week(formatDate(monday), formatDate(addDays(monday, 4)))}
                    {n.edited ? ` · ${t.editedOn(formatDate(todayKey(new Date(n.edited))))}` : ''}
                  </span>
                  <button
                    onClick={() => setEditing({ id: n.id, text: n.text })}
                    aria-label={t.edit}
                    title={t.edit}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-ink/20 text-ink"
                  >
                    <PencilIcon className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeleting(n)}
                    aria-label={t.delete}
                    title={t.delete}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-ink/20 text-ink"
                  >
                    <TrashIcon className="size-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing && (
        <Modal title={editing.id ? t.editTitle : t.newTitle} onClose={() => setEditing(null)}>
          <textarea
            value={editing.text}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            maxLength={MAX_NOTE}
            rows={7}
            placeholder={t.placeholder}
            aria-label={editing.id ? t.editTitle : t.newTitle}
            className="mt-3 w-full rounded-lg border border-ink/20 px-3 py-2"
            autoFocus
          />
          <div className="mt-4 flex gap-2">
            <button onClick={() => setEditing(null)} className="flex-1 rounded-full border border-ink py-2">
              {t.cancel}
            </button>
            <button
              onClick={save}
              disabled={!editing.text.trim()}
              className="flex-1 rounded-full bg-accent py-2 font-semibold text-paper disabled:opacity-40"
            >
              {t.save}
            </button>
          </div>
        </Modal>
      )}

      {deleting && (
        <Modal title={t.deleteTitle} onClose={() => setDeleting(null)}>
          <p className="mt-3 line-clamp-3 text-sm text-muted">{deleting.text}</p>
          <p className="mt-2 text-sm">{t.deleteBody}</p>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setDeleting(null)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-ink py-2">
              <BackIcon />
              {t.back}
            </button>
            <button
              onClick={() => {
                setState((s) => deleteNote(s, deleting.id))
                setDeleting(null)
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent py-2 font-semibold text-paper"
            >
              <TrashIcon />
              {t.delete}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
