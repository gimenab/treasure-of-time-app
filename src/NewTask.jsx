import { useState } from 'react'
import CategoryIcon from './CategoryIcon.jsx'
import { TAGS, TASK_MINUTES } from './catalog.js'
import { copy } from './copy.js'
import Modal from './Modal.jsx'
import { newRepeat, repeatOk } from './repeat.js'
import { Chip, RepeatPicker } from './Setup.jsx'

const t = copy.newTask

// Adds a task at any time of the week (CR-07): a name, an area, optional tags, what it is worth and
// how it repeats. It shows up today, unless today's bonus is already earned (then tomorrow).
export default function NewTask({ categories, onAdd, onClose }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(null)
  const [tags, setTags] = useState([])
  const [minutes, setMinutes] = useState(3)
  const [repeat, setRepeat] = useState(newRepeat)
  const ok = title.trim() && category && repeatOk(repeat)

  const toggleTag = (id) => setTags((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  return (
    <Modal title={t.title} onClose={onClose}>
      <div className="mt-3 space-y-4 text-sm">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={60}
          placeholder={t.namePlaceholder}
          aria-label={t.name}
          className="w-full rounded-lg border border-ink/20 px-3 py-2"
          autoFocus
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">{t.category}</span>
          {categories.map((c) => (
            <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              <span className="inline-flex items-center gap-1.5">
                <CategoryIcon id={c.id} className="size-4" />
                {c.name}
              </span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">{copy.tags.label}</span>
          {TAGS.map((id) => (
            <Chip key={id} active={tags.includes(id)} onClick={() => toggleTag(id)}>
              <span className="inline-flex items-center gap-1.5">
                <CategoryIcon id={id} className="size-4" />
                {copy.tags[id].short}
              </span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">{t.minutes}</span>
          {TASK_MINUTES.map((m) => (
            <Chip key={m} active={minutes === m} onClick={() => setMinutes(m)}>
              {copy.min(m)}
            </Chip>
          ))}
        </div>
        <RepeatPicker value={repeat} onChange={setRepeat} />
      </div>
      <button
        disabled={!ok}
        onClick={() =>
          onAdd({ id: `task-${Date.now().toString(36)}`, title: title.trim(), category, tags, minutes, repeat })
        }
        className="mt-5 w-full rounded-full bg-accent py-2 font-semibold text-paper disabled:opacity-40"
      >
        {t.save}
      </button>
    </Modal>
  )
}
