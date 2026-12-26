import { useRef, useState } from 'react'
import { copy } from './copy.js'
import { backupFile, emptyState, parseBackup } from './storage.js'

const t = copy.treasure

// Export, restore and delete (B-08, C-22), shared by the first-visit screen and the treasure card.
export function useDataActions({ state, setState, dayKey, onRestored }) {
  const fileInput = useRef(null)
  const [pending, setPending] = useState(null) // { kind: 'restore', state, date } | { kind: 'delete' }
  const [message, setMessage] = useState('')

  const exportCopy = () => {
    const { name, blob } = backupFile(state, dayKey)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setMessage(t.exported)
  }

  const pickFile = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const text = await file.text()
    const restored = parseBackup(text)
    if (!restored) {
      setPending(null)
      setMessage(t.restoreInvalid)
      return
    }
    setMessage('')
    setPending({ kind: 'restore', state: restored, date: JSON.parse(text).exportedOn })
  }

  const askDelete = () => {
    setMessage('')
    setPending({ kind: 'delete' })
  }

  const confirm = () => {
    if (pending.kind === 'restore') {
      setState(pending.state)
      onRestored(pending.date)
    } else {
      setState(emptyState())
    }
    setPending(null)
  }

  return { fileInput, exportCopy, pickFile, askDelete, pending, setPending, message, confirm }
}
