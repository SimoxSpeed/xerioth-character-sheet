import type { ReactNode } from 'react'
import type { LucideIcon } from '../../../../components/icons'
import styles from './PropertyList.module.less'

/**
 * Testa delle finestre dell'inventario (oggetto, categoria): il nome come titolo,
 * con eventuali comandi a destra (es. "In uso").
 */
export function TitleField({
  value,
  onChange,
  placeholder,
  label,
  children,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  children?: ReactNode
}) {
  return (
    <div className={styles.head}>
      <input
        className={styles.title}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        required
        data-autofocus
      />
      {children}
    </div>
  )
}

/** Elenco delle proprietà. qty-row: lo stile B della quantità mostra −/+ al passaggio. */
export function PropertyList({ children }: { children: ReactNode }) {
  return <div className={`qty-row ${styles.props}`}>{children}</div>
}

/** Riga dell'elenco: icona ed etichetta a sinistra, il controllo a destra. */
export function Property({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className={styles.prop}>
      <span className={styles.propLabel}>
        <Icon aria-hidden />
        {label}
      </span>
      <div className={styles.propValue}>{children}</div>
    </div>
  )
}
