import styles from './ProgressBar.module.less'

interface ProgressBarProps {
  /** Senza valore la barra è indeterminata: un tratto che scorre avanti e indietro (caricamento). */
  value?: number
  max?: number | null
  /** Testo accessibile, es. "Avanzamento Intelligenza". */
  label: string
  tone?: 'accent' | 'hp' | 'info' | 'xp' | 'success' | 'custom'
  /** Testo mostrato al passaggio del mouse. */
  title?: string
}

export function ProgressBar({ value, max = null, label, tone = 'accent', title }: ProgressBarProps) {
  const indeterminate = value === undefined
  const ratio = !indeterminate && max && max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : (max ?? undefined)}
      aria-valuenow={value}
      title={title}
    >
      <div
        className={`${styles.fill} ${styles[tone]} ${indeterminate ? styles.indeterminate : ''}`}
        // Riempimento largo quanto il binario, spostato a sinistra della parte vuota: si anima
        // transform (scheda grafica), non width, così resta fluido anche mentre la pagina lavora
        style={indeterminate ? undefined : { transform: `translateX(${(ratio - 1) * 100}%)` }}
      />
    </div>
  )
}
