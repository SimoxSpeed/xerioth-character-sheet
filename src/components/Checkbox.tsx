import type { ReactNode } from 'react'
import { CheckIcon } from './icons'
import styles from './Checkbox.module.less'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Testo accanto alla casella. */
  children?: ReactNode
  /** Etichetta per screen reader, quando non c'è testo accanto. */
  label?: string
  disabled?: boolean
  /** Classe in più sull'etichetta (dimensione e colore del testo). */
  className?: string
}

/**
 * Casella di spunta nello stile dell'app. Sotto c'è la checkbox del browser, invisibile:
 * tastiera, focus e screen reader restano quelli di sempre.
 */
export function Checkbox({ checked, onChange, children, label, disabled, className }: CheckboxProps) {
  return (
    <label className={`${styles.check} ${disabled ? styles.disabled : ''} ${className ?? ''}`}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={styles.box} aria-hidden>
        <CheckIcon />
      </span>
      {children}
    </label>
  )
}
