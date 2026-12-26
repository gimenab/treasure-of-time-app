import { useState } from 'react'
import { copy } from './copy.js'
import { maxMinutes, startTimer } from './timer.js'
import WildcardIcon from './WildcardIcon.jsx'
import { WILDCARD_MINUTES, getWildcard, startWildcard, tasksLeft } from './wildcard.js'

const t = copy.take
const QUICK = [5, 10, 15]

// Choosing how much time to take (B-09). Never more than the balance.
export default function TakeTime({ state, setState }) {
  const max = maxMinutes(state)
  const [picked, setPicked] = useState(null) // number | 'other'
  const [other, setOther] = useState('')

  const wildcard = <Wildcard state={state} setState={setState} />
  if (max <= 0) {
    return (
      <>
        <p className="mt-3 text-sm text-muted">{t.empty}</p>
        {wildcard}
        <Reminders state={state} setState={setState} />
      </>
    )
  }

  const minutes = picked === 'other' ? Math.min(Math.floor(Number(other)), max) : picked
  const valid = minutes > 0 && minutes <= max
  const chip = (active) =>
    `rounded-full border px-4 py-2 text-sm disabled:opacity-40 ${
      active ? 'border-accent bg-accent-soft' : 'border-ink/20 bg-card'
    }`

  return (
    <section>
      <p className="mt-1 text-sm text-muted">{t.hint}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setPicked(max)} className={chip(picked === max)}>
          {t.all(max)}
        </button>
        {QUICK.map((n) => (
          <button key={n} disabled={n > max} onClick={() => setPicked(n)} className={chip(picked === n)}>
            {n}
          </button>
        ))}
        <button onClick={() => setPicked('other')} className={chip(picked === 'other')}>
          {t.other}
        </button>
      </div>

      {picked === 'other' && (
        <label className="mt-3 flex items-center gap-2 text-sm">
          {t.otherLabel}
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max={max}
            value={other}
            onChange={(e) => setOther(e.target.value)}
            className="w-20 rounded-lg border border-ink/20 px-2 py-1"
            autoFocus
          />
          <span className="text-muted">/ {max}</span>
        </label>
      )}

      <button
        disabled={!valid}
        onClick={() => setState((s) => startTimer(s, minutes, Date.now()))}
        className="mt-4 w-full rounded-full bg-accent py-2 font-semibold text-paper disabled:opacity-40"
      >
        {t.start(valid && minutes)}
      </button>
      {wildcard}
      <Reminders state={state} setState={setState} />
    </section>
  )
}

// Switch for the reminders at 8 and 20 h (CR-07).
function Reminders({ state, setState }) {
  return (
    <label className="mt-4 flex items-start gap-2 border-t border-ink/10 pt-3 text-sm text-muted">
      <input
        type="checkbox"
        checked={!state.remindersOff}
        onChange={(e) => setState((s) => ({ ...s, remindersOff: !e.target.checked }))}
        className="mt-0.5 size-4"
      />
      {t.remindersLabel}
    </label>
  )
}

// The wildcard (S-01): shown even with a balance of 0, which is when it matters most.
function Wildcard({ state, setState }) {
  if (state.timer) return null
  if (!getWildcard(state).held) {
    return <p className="mt-3 text-sm text-muted">{t.wildcardNext(tasksLeft(state))}</p>
  }
  return (
    <div className="mt-4 border-t border-ink/10 pt-3">
      <button
        onClick={() => setState((s) => startWildcard(s, Date.now()))}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-accent py-2 font-semibold text-accent"
      >
        <WildcardIcon />
        {t.wildcard(WILDCARD_MINUTES)}
      </button>
      <p className="mt-1 text-sm text-muted">{t.wildcardHint}</p>
    </div>
  )
}
