import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import type { QuantityControlStyle } from '../features/settings/preferences'
import { NumberField, stepSize } from './NumberField'
import { AddIcon, MinusIcon, ScrubIcon, StepDownIcon, StepUpIcon } from './icons'
import styles from './QuantityControl.module.less'

/** Larghezza della colonna per ogni stile: fissa, così le righe restano allineate. */
export const QUANTITY_CONTROL_WIDTH: Record<QuantityControlStyle, string> = {
  pill: '150px',
  hover: '136px',
  spin: '120px',
  scrub: '132px',
}

/** Pixel di trascinamento per ogni unità (stile D). */
const SCRUB_PX = 6

interface Props {
  value: number
  onChange: (value: number) => void
  /** Nome dell'oggetto, per le etichette accessibili. */
  label: string
  variant: QuantityControlStyle
  min?: number
}

/**
 * Quantità nei quattro stili delle Impostazioni (docs/03 "Stili della quantità").
 * Sempre: separatore delle migliaia, clic sul numero per scriverlo, Maiusc ×10 e Ctrl ×100.
 * Lo stile B mostra −/+ quando il puntatore è su un antenato con classe globale `qty-row`.
 */
export function QuantityControl({ value, onChange, label, variant, min = 0 }: Props) {
  const set = (next: number) => onChange(Math.max(min, Math.round(next)))
  const step = (direction: 1 | -1) => (e: MouseEvent) => set(value + direction * stepSize(e))

  const number = (
    <NumberField
      className={styles.value}
      label={`Quantità ${label}`}
      value={value}
      min={min}
      arrowKeys
      onCommit={(v) => set(v ?? min)}
    />
  )
  const minus = (className: string | undefined, icon = <MinusIcon aria-hidden />) => (
    <button type="button" className={className} disabled={value <= min} onClick={step(-1)} aria-label={`Diminuisci quantità ${label}`}>
      {icon}
    </button>
  )
  const plus = (className: string | undefined, icon = <AddIcon aria-hidden />) => (
    <button type="button" className={className} onClick={step(1)} aria-label={`Aumenta quantità ${label}`}>
      {icon}
    </button>
  )

  switch (variant) {
    case 'pill':
      return (
        <span className={styles.pill} role="group" aria-label={`Quantità ${label}`}>
          {minus(styles.pillButton)}
          {number}
          {plus(styles.pillButton)}
        </span>
      )
    case 'hover':
      return (
        <span className={styles.hover} role="group" aria-label={`Quantità ${label}`}>
          {minus(styles.round)}
          <span className={styles.times} aria-hidden>
            ×
          </span>
          {number}
          {plus(styles.round)}
        </span>
      )
    case 'spin':
      return (
        <span className={styles.spin} role="group" aria-label={`Quantità ${label}`}>
          {number}
          <span className={styles.arrows}>
            {plus(styles.arrow, <StepUpIcon aria-hidden />)}
            {minus(styles.arrow, <StepDownIcon aria-hidden />)}
          </span>
        </span>
      )
    case 'scrub':
      return <ScrubQuantity value={value} set={set} label={label} number={number} />
  }
}

/** Stile D: maniglia da trascinare (1 unità ogni 6 px), frecce ←→ dalla tastiera. */
function ScrubQuantity({
  value,
  set,
  label,
  number,
}: {
  value: number
  set: (next: number) => void
  label: string
  number: ReactNode
}) {
  const drag = useRef<{ x0: number; start: number } | null>(null)
  const [preview, setPreview] = useState<number | null>(null)

  function onPointerDown(e: PointerEvent<HTMLSpanElement>) {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x0: e.clientX, start: value }
    setPreview(value)
  }

  function onPointerMove(e: PointerEvent<HTMLSpanElement>) {
    if (!drag.current) return
    const delta = Math.trunc((e.clientX - drag.current.x0) / SCRUB_PX) * stepSize(e)
    setPreview(Math.max(0, drag.current.start + delta))
  }

  function onPointerEnd() {
    if (drag.current && preview !== null && preview !== drag.current.start) set(preview)
    drag.current = null
    setPreview(null)
  }

  function onKeyDown(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    set(value + (e.key === 'ArrowRight' ? 1 : -1) * stepSize(e))
  }

  return (
    <span className={styles.scrub} role="group" aria-label={`Quantità ${label}`}>
      <span
        className={preview !== null ? styles.handleActive : styles.handle}
        role="slider"
        tabIndex={0}
        aria-label={`Trascina per cambiare la quantità ${label}`}
        aria-valuenow={value}
        aria-valuemin={0}
        title="Trascina a sinistra o a destra"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <ScrubIcon aria-hidden />
      </span>
      {preview !== null ? <span className={styles.previewValue}>{preview.toLocaleString('it-IT')}</span> : number}
    </span>
  )
}
