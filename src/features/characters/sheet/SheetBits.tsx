import { useState, type ReactNode, type SyntheticEvent } from 'react'
import { AdjustForm } from '../../../components/AdvancementControl'
import { ProgressBar } from '../../../components/ProgressBar'
import styles from './SheetBits.module.less'

const stop = (event: SyntheticEvent) => event.stopPropagation()

/**
 * Contenitore per i campi modificabili dentro una riga (tirabile o con dettaglio):
 * il clic modifica il valore, non apre il pannello del tiro né il dettaglio.
 */
export function NoRoll({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={className} onClick={stop} onPointerDown={stop} onContextMenu={stop} onKeyDown={stop}>
      {children}
    </span>
  )
}

/**
 * Avanzamento: linea sottile con i punti piccoli. Un clic sui punti apre il campo
 * per aggiungere o togliere punti (la scheda è sempre modificabile).
 * Al MAX la scritta prende il posto della linea, nello stesso spazio.
 */
export function ProgressLine({
  name,
  value,
  max,
  onChange,
  suggested,
  maxed = false,
}: {
  name: string
  value: number
  max: number | null
  onChange: (value: number) => void
  suggested?: number
  maxed?: boolean
}) {
  const [adjusting, setAdjusting] = useState(false)

  if (maxed) {
    return (
      // La linea resta, invisibile, per tenere le stesse misure; sopra la scritta MAX
      <span className={`${styles.line} ${styles.lineMaxed}`}>
        <span className={styles.placeholder} aria-hidden inert>
          <ProgressBar label={`Avanzamento ${name}`} value={value} max={max} />
          <span className={styles.pointsArea}>
            <span className={styles.points}>
              {value.toLocaleString('it-IT')} / {max?.toLocaleString('it-IT') ?? '—'}
            </span>
          </span>
        </span>
        <span className={styles.maxLabel}>MAX</span>
      </span>
    )
  }

  return (
    // Solo i punti (e il campo per aggiungerli) non tirano: la barra fa parte della riga
    <span className={styles.line}>
      <ProgressBar label={`Avanzamento ${name}`} value={value} max={max} />
      <NoRoll className={styles.pointsArea}>
        {adjusting ? (
          <AdjustForm
            name={name}
            suggested={suggested}
            onApply={(delta) => onChange(Math.max(0, value + delta))}
            onClose={() => setAdjusting(false)}
          />
        ) : (
          <button
            type="button"
            className={styles.points}
            onClick={() => setAdjusting(true)}
            title="Aggiungi o togli punti"
            aria-label={`Avanzamento ${name}: ${value} su ${max ?? '—'}. Aggiungi o togli punti`}
          >
            {value.toLocaleString('it-IT')} / {max?.toLocaleString('it-IT') ?? '—'}
          </button>
        )}
      </NoRoll>
    </span>
  )
}
