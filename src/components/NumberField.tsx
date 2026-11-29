import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import styles from './NumberField.module.less'

interface NumberFieldProps {
  value: number | null
  onCommit: (value: number | null) => void
  /** Etichetta per screen reader / tooltip. */
  label: string
  min?: number
  max?: number
  /** Consente di svuotare il campo (→ null). */
  nullable?: boolean
  placeholder?: string
  className?: string
  disabled?: boolean
  /** Mentre si scrive, le frecce ↑↓ cambiano il valore (Maiusc ×10, Ctrl ×100). */
  arrowKeys?: boolean
  /** Riceve la funzione che apre il campo, per chi deve farlo scrivere da fuori. */
  editRef?: RefObject<(() => void) | null>
}

/** Scatto con i tasti modificatori: Maiusc ×10, Ctrl (o Cmd) ×100. */
export function stepSize(event: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): number {
  return event.ctrlKey || event.metaKey ? 100 : event.shiftKey ? 10 : 1
}

/**
 * Numero modificabile "in linea": si mostra come testo, al clic diventa un campo.
 * Invio o uscita dal campo salvano; Esc annulla.
 */
export function NumberField({
  value,
  onCommit,
  label,
  min,
  max,
  nullable = false,
  placeholder = '—',
  className,
  disabled,
  arrowKeys = false,
  editRef,
}: NumberFieldProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  function start() {
    if (disabled) return
    setDraft(value === null ? '' : String(value))
    setEditing(true)
  }

  useEffect(() => {
    if (!editRef) return
    editRef.current = start
    return () => {
      editRef.current = null
    }
  })

  function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (trimmed === '') {
      if (nullable && value !== null) onCommit(null)
      return
    }
    let parsed = Number(trimmed.replace(/\./g, '').replace(',', '.'))
    if (!Number.isFinite(parsed)) return
    parsed = Math.round(parsed)
    if (min !== undefined) parsed = Math.max(min, parsed)
    if (max !== undefined) parsed = Math.min(max, parsed)
    if (parsed !== value) onCommit(parsed)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // preventDefault: l'Invio non deve "premere" ciò che riceve il focus subito dopo
    // (es. la ✕ della finestra della motivazione, che annullerebbe la modifica)
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    }
    if (event.key === 'Escape') setEditing(false)
    if (arrowKeys && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      const current = Number(draft.replace(/\./g, '').replace(',', '.')) || 0
      let next = current + (event.key === 'ArrowUp' ? 1 : -1) * stepSize(event)
      if (min !== undefined) next = Math.max(min, next)
      if (max !== undefined) next = Math.min(max, next)
      setDraft(String(next))
    }
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        className={`${styles.input} ${className ?? ''}`}
        inputMode="numeric"
        aria-label={label}
        value={draft}
        style={{ width: `${Math.max(draft.length, 1) + 0.5}ch` }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
      />
    )
  }

  return (
    <button
      type="button"
      className={`${styles.display} ${className ?? ''}`}
      onClick={start}
      title={disabled ? label : `${label} — clic per modificare`}
      aria-label={`${label}: ${value ?? placeholder}`}
      disabled={disabled}
    >
      {value === null ? placeholder : value.toLocaleString('it-IT')}
    </button>
  )
}
