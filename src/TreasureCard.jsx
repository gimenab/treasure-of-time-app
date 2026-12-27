import { BackIcon, DownloadIcon, HourglassIcon, TrashIcon, UploadIcon } from './ActionIcons.jsx'
import { copy } from './copy.js'
import { formatDate } from './date.js'
import Modal from './Modal.jsx'
import RingBadge from './RingBadge.jsx'
import { useDataActions } from './useDataActions.js'

const t = copy.treasure

// Everything about the minutes in one white card (CR-10): the minutes to take, the minutes taken
// (a ring that links to the log) and the hourglass that opens "take time", three round pieces of the
// same size; the export, restore and delete icons under them. Delete and restore ask in a dialog.
const PIECE = 'size-20'

export default function TreasureCard({ state, setState, dayKey, onRestored, glowKey, onOpenLog, onTake, takeDisabled }) {
  const { fileInput, exportCopy, pickFile, askDelete, pending, setPending, message, confirm } = useDataActions({
    state,
    setState,
    dayKey,
    onRestored,
  })

  const action = 'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-ink/20 text-ink'

  return (
    <section className="rounded-2xl bg-card px-4 py-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div
          role="img"
          aria-label={copy.home.takeAvailable(state.treasure)}
          title={copy.home.takeAvailable(state.treasure)}
          className={`flex ${PIECE} shrink-0 flex-col items-center justify-center rounded-full bg-accent-soft`}
        >
          <span key={glowKey} className={`font-display text-2xl leading-none text-accent${glowKey ? ' glow' : ''}`}>
            {state.treasure}
          </span>
          <span className="mt-0.5 text-xs text-muted">min</span>
        </div>
        <RingBadge
          className={PIECE}
          label={`${copy.home.minutes(state.minutesLived)} · ${copy.home.openMoments}`}
          onClick={onOpenLog}
        >
          <span className="font-display text-accent text-2xl">{state.minutesLived}</span>
          <span className="mt-0.5 text-xs text-muted">min</span>
        </RingBadge>
        <button
          onClick={onTake}
          disabled={takeDisabled}
          aria-label={copy.home.takeButton}
          title={copy.home.takeButton}
          className={`inline-flex ${PIECE} shrink-0 items-center justify-center rounded-full bg-accent text-paper shadow-md disabled:opacity-40`}
        >
          <HourglassIcon className="size-8" />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button onClick={exportCopy} aria-label={t.export} title={t.export} className={action}>
          <DownloadIcon />
        </button>
        <button onClick={() => fileInput.current.click()} aria-label={t.restore} title={t.restore} className={action}>
          <UploadIcon />
        </button>
        <button onClick={askDelete} aria-label={t.delete} title={t.delete} className={action}>
          <TrashIcon />
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={pickFile} className="hidden" />
      </div>
      {message && <p className="mt-2 text-center text-xs text-muted">{message}</p>}

      {pending && (
        <Modal title={pending.kind === 'restore' ? t.restoreTitle : t.deleteTitle} onClose={() => setPending(null)}>
          <p className="mt-3 text-sm">
            {pending.kind === 'restore' ? t.restoreConfirm(formatDate(pending.date)) : t.deleteConfirm}
          </p>
          <div className="mt-5 flex gap-2">
            <button
              onClick={() => setPending(null)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-ink py-2"
            >
              <BackIcon />
              {t.back}
            </button>
            <button
              onClick={confirm}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent py-2 font-semibold text-paper"
            >
              {pending.kind === 'restore' ? <UploadIcon /> : <TrashIcon />}
              {pending.kind === 'restore' ? t.restoreYes : t.deleteYes}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
