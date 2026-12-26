import { BackIcon, DownloadIcon, TrashIcon, UploadIcon } from './ActionIcons.jsx'
import { copy } from './copy.js'
import { formatDate } from './date.js'
import InfoTip from './InfoTip.jsx'
import Modal from './Modal.jsx'
import { useDataActions } from './useDataActions.js'

const t = copy.treasure

// The balance and the data controls, right on the home (CR-07): the number first, the three actions
// as icons under it, and the explanations in tooltips. Delete and restore ask in a dialog.
export default function TreasureCard({ state, setState, dayKey, onRestored, glowKey }) {
  const { fileInput, exportCopy, pickFile, askDelete, pending, setPending, message, confirm } = useDataActions({
    state,
    setState,
    dayKey,
    onRestored,
  })

  const action = 'inline-flex size-9 items-center justify-center rounded-full border border-ink/20 text-ink'

  return (
    <section className="flex-1 rounded-2xl bg-card px-4 py-4 shadow-sm">
      <div className="flex items-center gap-1">
        <span key={glowKey} className={`font-display text-3xl text-accent${glowKey ? ' glow' : ''}`}>
          {copy.home.minutes(state.treasure)}
        </span>
        <InfoTip text={t.body} label={t.title} />
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <button onClick={exportCopy} aria-label={t.export} title={t.export} className={action}>
          <DownloadIcon />
        </button>
        <button onClick={() => fileInput.current.click()} aria-label={t.restore} title={t.restore} className={action}>
          <UploadIcon />
        </button>
        <button onClick={askDelete} aria-label={t.delete} title={t.delete} className={action}>
          <TrashIcon />
        </button>
        <InfoTip text={t.dataHint} label={t.dataTitle} />
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={pickFile} className="hidden" />
      </div>
      {message && <p className="mt-2 text-xs text-muted">{message}</p>}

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
