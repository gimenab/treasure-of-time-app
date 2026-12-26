import { useState } from 'react'
import CategoryIcon from './CategoryIcon.jsx'
import { CATALOG, TAGS, TASK_MINUTES } from './catalog.js'
import { copy } from './copy.js'
import { newRepeat, repeatOk } from './repeat.js'
import { Chip, RepeatPicker } from './Setup.jsx'
import { categoryFor } from './tasks.js'

const t = copy.editor
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const moveItem = (list, i, dir) => {
  const j = i + dir
  if (j < 0 || j >= list.length) return list
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

// Edit everything after the first setup (CR-04): categories, their tasks and each task's steps.
// The caller saves the result as a plan that starts tomorrow.
export default function Editor({ categories: initialCategories, tasks: initialTasks, onSave, onCancel }) {
  const [categories, setCategories] = useState(initialCategories)
  const [tasks, setTasks] = useState(() => initialTasks.map((x) => ({ ...x, steps: x.steps ?? [], tags: x.tags ?? [] })))
  const [openId, setOpenId] = useState(null)
  const [removingId, setRemovingId] = useState(null) // category being deleted
  const [moveTarget, setMoveTarget] = useState(null)
  const [showSuggested, setShowSuggested] = useState(false)

  const catIds = categories.map((c) => c.id)
  const orphan = tasks.filter((x) => !catIds.includes(x.category))
  const taskOk = (x) => x.title.trim() && catIds.includes(x.category) && repeatOk(x.repeat)
  const canSave =
    tasks.length > 0 && categories.length > 0 && categories.every((c) => c.name.trim()) && tasks.every(taskOk)

  const changeTask = (id, patch) => setTasks((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const addTask = (category) => {
    const id = uid('task')
    setTasks((l) => [...l, { id, title: '', category, minutes: 3, custom: true, repeat: newRepeat(), steps: [], tags: [] }])
    setOpenId(id)
  }
  const moveTask = (id, dir) =>
    setTasks((l) => {
      const task = l.find((x) => x.id === id)
      const sameCat = l.filter((x) => x.category === task.category)
      const swapWith = sameCat[sameCat.findIndex((x) => x.id === id) + dir]
      if (!swapWith) return l
      return moveItem(l, l.findIndex((x) => x.id === id), l.findIndex((x) => x.id === swapWith.id) - l.findIndex((x) => x.id === id))
    })
  const changeSteps = (id, fn) => setTasks((l) => l.map((x) => (x.id === id ? { ...x, steps: fn(x.steps) } : x)))

  const askRemoveCategory = (c) => {
    if (tasks.some((x) => x.category === c.id)) {
      setRemovingId(c.id)
      setMoveTarget(categories.find((x) => x.id !== c.id).id)
    } else {
      setCategories((l) => l.filter((x) => x.id !== c.id))
    }
  }
  const confirmRemoveCategory = () => {
    setTasks((l) => l.map((x) => (x.category === removingId ? { ...x, category: moveTarget } : x)))
    setCategories((l) => l.filter((x) => x.id !== removingId))
    setRemovingId(null)
  }

  const suggested = CATALOG.filter((c) => !tasks.some((x) => x.id === c.id))
  const addSuggested = (c) =>
    setTasks((l) => [
      ...l,
      {
        id: c.id,
        title: copy.tasks[c.id],
        category: categoryFor(categories, c.category),
        minutes: c.minutes,
        custom: false,
        repeat: newRepeat(),
        steps: [],
        tags: [],
      },
    ])

  const save = () =>
    onSave({
      categories: categories.map((c) => ({ ...c, name: c.name.trim() })),
      tasks: tasks.map((x) => ({
        ...x,
        title: x.title.trim(),
        steps: x.steps.filter((s) => s.title.trim()).map((s) => ({ ...s, title: s.title.trim() })),
      })),
    })

  const section = (id, heading, list, header) => (
    <section key={id} className="mt-6">
      {header}
      <ul className="mt-2 space-y-2">
        {list.map((x, i) => (
          <TaskCard
            key={x.id}
            task={x}
            categories={categories}
            open={openId === x.id}
            onToggle={() => setOpenId(openId === x.id ? null : x.id)}
            onChange={(patch) => changeTask(x.id, patch)}
            onSteps={(fn) => changeSteps(x.id, fn)}
            onMove={(dir) => moveTask(x.id, dir)}
            first={i === 0}
            last={i === list.length - 1}
            onRemove={() => setTasks((l) => l.filter((y) => y.id !== x.id))}
          />
        ))}
      </ul>
      {id && (
        <button onClick={() => addTask(id)} className="mt-2 text-sm font-medium text-accent underline">
          {t.addTask}
        </button>
      )}
    </section>
  )

  return (
    <main className="mx-auto max-w-md px-5 pt-10 pb-24">
      <h1 className="font-display text-accent text-3xl">{t.title}</h1>
      <p className="mt-1 text-muted">{t.intro}</p>

      {orphan.length > 0 &&
        section(
          null,
          t.uncategorized,
          orphan,
          <div>
            <h2 className="font-display text-xl">{t.uncategorized}</h2>
            <p className="text-sm text-accent">{t.uncategorizedHint}</p>
          </div>,
        )}

      {categories.map((c) =>
        section(
          c.id,
          c.name,
          tasks.filter((x) => x.category === c.id),
          <div>
            <div className="flex items-center gap-2">
              <input
                value={c.name}
                onChange={(e) =>
                  setCategories((l) => l.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))
                }
                maxLength={30}
                aria-label={t.categoryName}
                className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-card px-3 py-1 font-display text-xl"
              />
              {categories.length > 1 && (
                <button onClick={() => askRemoveCategory(c)} className="text-sm text-muted underline">
                  {t.removeCategory}
                </button>
              )}
            </div>
            {removingId === c.id && (
              <div className="mt-2 rounded-2xl bg-accent-soft p-3 text-sm">
                <p>{t.moveTo(tasks.filter((x) => x.category === c.id).length)}</p>
                <select
                  value={moveTarget}
                  onChange={(e) => setMoveTarget(e.target.value)}
                  aria-label={t.moveTo(0)}
                  className="mt-2 w-full rounded-lg border border-ink/15 bg-card px-3 py-2"
                >
                  {categories
                    .filter((x) => x.id !== c.id)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
                <div className="mt-2 flex gap-3">
                  <button onClick={confirmRemoveCategory} className="rounded-full bg-accent px-4 py-1.5 text-paper">
                    {t.moveConfirm}
                  </button>
                  <button onClick={() => setRemovingId(null)} className="underline">
                    {t.cancel}
                  </button>
                </div>
              </div>
            )}
          </div>,
        ),
      )}

      <button
        onClick={() => setCategories((l) => [...l, { id: uid('cat'), name: t.newCategory }])}
        className="mt-6 text-sm font-medium text-accent underline"
      >
        {t.addCategory}
      </button>

      <section className="mt-8">
        <button onClick={() => setShowSuggested((v) => !v)} className="font-display text-xl">
          {t.suggested} {showSuggested ? '▴' : '▾'}
        </button>
        {showSuggested && (
          <>
            <p className="text-sm text-muted">{suggested.length ? t.suggestedHint : t.suggestedNone}</p>
            <ul className="mt-2 space-y-2">
              {suggested.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-2 shadow-sm">
                  <span className="flex-1">{copy.tasks[c.id]}</span>
                  <span className="text-sm text-muted">{copy.min(c.minutes)}</span>
                  <button onClick={() => addSuggested(c)} className="text-sm font-medium text-accent underline">
                    {t.add}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {!canSave && <p className="mt-6 text-sm text-accent">{t.fix}</p>}
      <button
        onClick={save}
        disabled={!canSave}
        className="mt-4 w-full rounded-full bg-accent py-3 font-semibold text-paper disabled:opacity-40"
      >
        {t.save}
      </button>
      <button onClick={onCancel} className="mt-3 w-full rounded-full border border-ink py-3">
        {t.cancel}
      </button>
    </main>
  )
}

function TaskCard({ task, categories, open, onToggle, onChange, onSteps, onMove, first, last, onRemove }) {
  const repeatText = copy.setup.repeat[task.repeat.type] ?? copy.setup.repeat.daily
  return (
    <li className="rounded-2xl bg-card p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <button onClick={onToggle} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span className="block truncate">{task.title.trim() || t.untitled}</span>
          <span className="block text-xs text-muted">
            {[copy.min(task.minutes), repeatText, task.tags.length > 0 && task.tags.map((id) => copy.tags[id].short).join(', '), task.steps.length > 0 && t.stepsCount(task.steps.length)]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </button>
        <button onClick={() => onMove(-1)} disabled={first} aria-label={`${t.up}: ${task.title}`} className="px-1 text-muted disabled:opacity-30">
          ▲
        </button>
        <button onClick={() => onMove(1)} disabled={last} aria-label={`${t.down}: ${task.title}`} className="px-1 text-muted disabled:opacity-30">
          ▼
        </button>
        <button onClick={onToggle} className="text-sm text-accent underline">
          {open ? t.close : t.edit}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3 border-t border-ink/10 pt-3 text-sm">
          <input
            value={task.title}
            onChange={(e) => onChange({ title: e.target.value })}
            maxLength={60}
            placeholder={t.taskTitle}
            aria-label={t.taskTitle}
            className="w-full rounded-lg border border-ink/15 px-3 py-2"
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted">{t.minutes}</span>
            {TASK_MINUTES.map((m) => (
              <Chip key={m} active={task.minutes === m} onClick={() => onChange({ minutes: m })}>
                {copy.min(m)}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted">{t.category}</span>
            {categories.map((c) => (
              <Chip key={c.id} active={task.category === c.id} onClick={() => onChange({ category: c.id })}>
                {c.name}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted">{t.tagsLabel}</span>
            {TAGS.map((id) => (
              <Chip
                key={id}
                active={task.tags.includes(id)}
                onClick={() =>
                  onChange({ tags: task.tags.includes(id) ? task.tags.filter((x) => x !== id) : [...task.tags, id] })
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  <CategoryIcon id={id} className="size-4" />
                  {copy.tags[id].short}
                </span>
              </Chip>
            ))}
          </div>
          <RepeatPicker value={task.repeat} onChange={(repeat) => onChange({ repeat })} />

          <div>
            <p className="text-muted">{t.steps}</p>
            <ul className="mt-1 space-y-2">
              {task.steps.map((st, i) => (
                <li key={st.id} className="flex items-center gap-2">
                  <input
                    value={st.title}
                    onChange={(e) =>
                      onSteps((l) => l.map((x) => (x.id === st.id ? { ...x, title: e.target.value } : x)))
                    }
                    maxLength={60}
                    placeholder={t.stepPlaceholder}
                    aria-label={`${t.steps} ${i + 1}`}
                    className="min-w-0 flex-1 rounded-lg border border-ink/15 px-3 py-1"
                  />
                  <button onClick={() => onSteps((l) => moveItem(l, i, -1))} disabled={i === 0} aria-label={`${t.up}: ${st.title}`} className="px-1 text-muted disabled:opacity-30">
                    ▲
                  </button>
                  <button onClick={() => onSteps((l) => moveItem(l, i, 1))} disabled={i === task.steps.length - 1} aria-label={`${t.down}: ${st.title}`} className="px-1 text-muted disabled:opacity-30">
                    ▼
                  </button>
                  <button onClick={() => onSteps((l) => l.filter((x) => x.id !== st.id))} className="text-muted underline">
                    {t.removeStep}
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => onSteps((l) => [...l, { id: uid('step'), title: '' }])}
              className="mt-2 font-medium text-accent underline"
            >
              {t.addStep}
            </button>
          </div>

          <button onClick={onRemove} className="text-muted underline">
            {t.removeTask}
          </button>
        </div>
      )}
    </li>
  )
}
