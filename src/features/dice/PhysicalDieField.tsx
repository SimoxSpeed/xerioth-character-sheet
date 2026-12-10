import { useState, type KeyboardEvent } from 'react'
import styles from './PhysicalDieField.module.less'

export function parsePhysical(text: string): number | null {
  const n = Math.trunc(Number(text))
  return n >= 1 && n <= 20 ? n : null
}

/** Il testo scritto non è un risultato del d20 (il campo vuoto va bene: si tira il d20 virtuale). */
export function isPhysicalInvalid(text: string): boolean {
  return text.trim() !== '' && parsePhysical(text) === null
}

/**
 * Risultato del dado fisico (1–20). Invio registra il tiro, come il pulsante;
 * col campo vuoto non fa niente, con un valore non valido colora il campo di rosso finché non torna valido.
 */
export function PhysicalDieField({
  value,
  onChange,
  onSubmit,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}) {
  const [showError, setShowError] = useState(false)
  const invalid = isPhysicalInvalid(value)

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (value.trim() === '') return
    if (invalid) setShowError(true)
    else onSubmit()
  }

  return (
    <input
      className={`input ${styles.physical} ${showError && invalid ? styles.error : ''}`}
      type="number"
      min={1}
      max={20}
      value={value}
      onChange={(e) => {
        if (!isPhysicalInvalid(e.target.value)) setShowError(false)
        onChange(e.target.value)
      }}
      onKeyDown={onKeyDown}
      placeholder="1–20"
      aria-label="Risultato del dado fisico"
      aria-invalid={invalid}
    />
  )
}
