import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { Dialog } from '../../../components/Dialog'
import styles from './PortraitDialog.module.less'

/**
 * Link dell'immagine del ritratto: salva all'uscita dal campo o con Invio, vuoto toglie il ritratto.
 * Le immagini non si caricano: resta dove sta, nella scheda c'è solo il link.
 */
export function PortraitLinkField({ value, onCommit }: { value: string | null; onCommit: (url: string | null) => void }) {
  const [draft, setDraft] = useState(value ?? '')
  const [prev, setPrev] = useState(value)
  // Il valore cambia da fuori (Rimuovi, altra finestra): il campo lo segue
  if (prev !== value) {
    setPrev(value)
    setDraft(value ?? '')
  }

  function commit() {
    const next = draft.trim() || null
    if (next !== value) onCommit(next)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    }
  }

  return (
    <input
      className="input"
      type="url"
      inputMode="url"
      aria-label="Link all'immagine del personaggio"
      placeholder="Link all'immagine del personaggio"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  )
}

/** PC: il clic sul ritratto apre l'anteprima grande con il link e Rimuovi. */
export function PortraitDialog({
  open,
  onClose,
  value,
  preview,
  onChange,
}: {
  open: boolean
  onClose: () => void
  value: string | null
  /** Il ritratto in grande. */
  preview: ReactNode
  onChange: (url: string | null) => void
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Ritratto" width={380}>
      <div className={styles.body}>
        {preview}
        <PortraitLinkField value={value} onCommit={onChange} />
        <button type="button" className={`btn btn--danger ${styles.remove}`} onClick={() => onChange(null)} disabled={!value}>
          Rimuovi
        </button>
      </div>
    </Dialog>
  )
}
