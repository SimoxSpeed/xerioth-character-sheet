import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import type { QuantityControlStyle } from '../features/settings/preferences'
import { NumberField, stepSize } from './NumberField'
import { AddIcon, MinusIcon, ScrubIcon, StepDownIcon, StepUpIcon } from './icons'
import styles from './QuantityControl.module.less'

/**
 * Larghezza della colonna per ogni stile: fissa, così le righe restano allineate.
 * Pensata per 3 cifre; oltre, il numero rimpicciolisce quanto basta per entrare.
 */
export const QUANTITY_CONTROL_WIDTH: Record<QuantityControlStyle, string> = {
  pill: '110px',
  hover: '100px',
  spin: '78px',
  scrub: '92px',
}

/** Come sopra, per le cariche: "residue / totali" (es. 185 / 220) e, da scarico, cestino e Ricarica. */
export const CHARGES_CONTROL_WIDTH: Record<QuantityControlStyle, string> = {
  pill: '140px',
  hover: '124px',
  spin: '108px',
  scrub: '136px',
}

/** Pixel di trascinamento per ogni unità (stile D). */
const SCRUB_PX = 6

/** Comando che prende il posto di − o + (es. cestino e Ricarica di un oggetto scarico). */
export interface ControlAction {
  label: string
  icon: ReactNode
  onClick: () => void
  tone?: 'danger' | 'accent'
}

interface Props {
  /** null = non compilato (si mostra "—" e i passi partono da 0). */
  value: number | null
  onChange: (value: number) => void
  /** Nome dell'oggetto, per le etichette accessibili. */
  label: string
  variant: QuantityControlStyle
  min?: number
  /** Tetto per + e per il numero scritto; null = nessuno. */
  max?: number | null
  /** Cosa si conta, per le etichette accessibili: "quantità", "cariche"… */
  noun?: string
  /** Secondo numero dopo "/", modificabile (es. cariche totali). */
  total?: { value: number | null; onChange: (value: number | null) => void }
  minusAction?: ControlAction
  plusAction?: ControlAction
  /** Numeri e bordo in rosso (es. oggetto scarico). */
  danger?: boolean
  /** Segno davanti al numero: "×" per la quantità (predefinito senza totale), un'icona per le cariche. */
  marker?: ReactNode
  /** Bordo colorato: "mana" per le cariche. */
  tone?: 'mana'
  /** Non compilato: bordo tratteggiato e numeri tenui (es. oggetto senza cariche). */
  empty?: boolean
  /** Riceve la funzione che apre il campo del numero (vedi NumberField). */
  editRef?: RefObject<(() => void) | null>
}

/**
 * Quantità (o cariche) nei quattro stili delle Impostazioni (docs/03 "Stili della quantità").
 * Sempre: separatore delle migliaia, clic sul numero per scriverlo, Maiusc ×10 e Ctrl ×100.
 * Lo stile B mostra −/+ quando il puntatore è su un antenato con classe globale `qty-row`.
 */
export function QuantityControl({
  value,
  onChange,
  label,
  variant,
  min = 0,
  max = null,
  noun = 'quantità',
  total,
  minusAction,
  plusAction,
  danger = false,
  marker = total ? undefined : '×',
  tone,
  empty = false,
  editRef,
}: Props) {
  const current = value ?? min
  const clamp = (next: number) => Math.max(min, max === null ? next : Math.min(max, next))
  const set = (next: number) => onChange(clamp(Math.round(next)))
  const step = (direction: 1 | -1) => (e: MouseEvent) => set(current + direction * stepSize(e))
  const Noun = noun.charAt(0).toUpperCase() + noun.slice(1)
  const groupLabel = `${Noun} ${label}`

  const residue = (
    <NumberField
      className={styles.part}
      label={total ? `${Noun} residue ${label}` : groupLabel}
      value={value}
      nullable={value === null}
      min={min}
      max={max ?? undefined}
      arrowKeys
      editRef={editRef}
      onCommit={(v) => set(v ?? min)}
    />
  )
  // Se non entra il numero rimpicciolisce quanto basta: la colonna non si allarga
  const fitRef = useRef<HTMLSpanElement>(null)
  useFitFont(fitRef, `${variant} ${value ?? '—'}/${total ? (total.value ?? '—') : ''}`)
  const number = (
    <span ref={fitRef} className={`${styles.value} ${styles.fraction} ${danger ? styles.danger : ''}`}>
      {marker !== undefined && (
        <span className={styles.marker} aria-hidden>
          {marker}
        </span>
      )}
      {residue}
      {total && (
        <>
          <span className={styles.slash}>/</span>
          <NumberField
            className={styles.part}
            label={`${Noun} totali ${label}`}
            value={total.value}
            nullable
            min={0}
            onCommit={total.onChange}
          />
        </>
      )}
    </span>
  )
  // Bordo: blu per le cariche, rosso da scarico; tratteggiato se non compilato
  const border = `${(danger ? styles.borderDanger : tone === 'mana' ? styles.borderMana : '') ?? ''} ${
    empty ? styles.borderEmpty : ''
  }`

  const button = (
    className: string | undefined,
    action: ControlAction | undefined,
    fallback: { icon: ReactNode; label: string; onClick: (e: MouseEvent) => void; disabled: boolean },
  ) =>
    action ? (
      <button
        type="button"
        className={`${className ?? ''} ${action.tone === 'danger' ? styles.actionDanger : styles.actionAccent}`}
        onClick={action.onClick}
        aria-label={`${action.label} ${label}`}
        title={action.label}
      >
        {action.icon}
      </button>
    ) : (
      <button
        type="button"
        className={className}
        disabled={fallback.disabled}
        onClick={fallback.onClick}
        aria-label={`${fallback.label} ${noun} ${label}`}
      >
        {fallback.icon}
      </button>
    )
  const minus = (className: string | undefined, icon: ReactNode = <MinusIcon aria-hidden />) =>
    button(className, minusAction, { icon, label: 'Diminuisci', onClick: step(-1), disabled: current <= min })
  const plus = (className: string | undefined, icon: ReactNode = <AddIcon aria-hidden />) =>
    button(className, plusAction, {
      icon,
      label: 'Aumenta',
      onClick: step(1),
      disabled: max !== null && current >= max,
    })

  switch (variant) {
    case 'pill':
      return (
        <span className={`${styles.pill} ${border}`} role="group" aria-label={groupLabel}>
          {minus(styles.pillButton)}
          {number}
          {plus(styles.pillButton)}
        </span>
      )
    case 'hover':
      return (
        <span className={`${styles.hover} ${border}`} role="group" aria-label={groupLabel}>
          {minus(styles.round)}
          {number}
          {plus(styles.round)}
        </span>
      )
    case 'spin':
      return (
        <span className={`${styles.spin} ${border}`} role="group" aria-label={groupLabel}>
          {number}
          <span className={styles.arrows}>
            {plus(styles.arrow, <StepUpIcon aria-hidden />)}
            {minus(styles.arrow, <StepDownIcon aria-hidden />)}
          </span>
        </span>
      )
    case 'scrub':
      return (
        <ScrubQuantity
          value={current}
          set={set}
          clamp={clamp}
          label={label}
          noun={noun}
          groupLabel={groupLabel}
          number={number}
          border={border}
          before={minusAction && minus(styles.side)}
          after={plusAction && plus(styles.side)}
        />
      )
  }
}

/** Dimensione minima del numero rimpicciolito, in px. */
const MIN_FONT = 8

/**
 * Rimpicciolisce il carattere di `ref` quanto basta perché i suoi figli, affiancati, entrino nella sua larghezza.
 * Si rifà quando cambia `key` (il testo mostrato), quando cambia la larghezza, quando cambiano i caratteri
 * e quando arrivano i caratteri web.
 */
function useFitFont(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let width = -1
    function fit(force: boolean) {
      if (!el || (!force && el.clientWidth === width)) return
      width = el.clientWidth
      el.style.fontSize = ''
      const cs = getComputedStyle(el)
      const available = width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      let size = parseFloat(cs.fontSize)
      // Si misura il testo, non i riquadri: i numeri possono perdere i loro margini prima di rimpicciolire.
      // Il segno (icona) non cambia col carattere: qualche passo per arrivare alla misura giusta
      const gap = parseFloat(cs.columnGap) || 0
      const range = document.createRange()
      const measure = () =>
        [...el.children].reduce((sum, child, i) => {
          const style = getComputedStyle(child)
          range.selectNodeContents(child)
          const width = child.classList.contains(styles.marker ?? '')
            ? child.getBoundingClientRect().width + parseFloat(style.marginRight)
            : Math.max(range.getBoundingClientRect().width, parseFloat(style.minWidth) || 0)
          return sum + width + (i > 0 ? gap : 0)
        }, 0)
      for (let i = 0; i < 4; i++) {
        const needed = measure()
        if (needed <= available + 0.5 || size <= MIN_FONT) return
        size = Math.max(MIN_FONT, Math.floor(size * (available / needed) * 10) / 10)
        el.style.fontSize = `${size}px`
      }
    }
    fit(true)
    const observer = new ResizeObserver(() => fit(false))
    observer.observe(el)
    // Caratteri scelti nelle Impostazioni: variabili CSS sulla radice (vedi applyFont)
    const fontChange = new MutationObserver(() => fit(true))
    fontChange.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    const refit = () => fit(true)
    void document.fonts.ready.then(refit)
    document.fonts.addEventListener('loadingdone', refit)
    return () => {
      observer.disconnect()
      fontChange.disconnect()
      document.fonts.removeEventListener('loadingdone', refit)
    }
  }, [ref, key])
}

/** Stile D: maniglia da trascinare (1 unità ogni 6 px), frecce ←→ dalla tastiera. */
function ScrubQuantity({
  value,
  set,
  clamp,
  label,
  noun,
  groupLabel,
  number,
  border,
  before,
  after,
}: {
  value: number
  set: (next: number) => void
  clamp: (next: number) => number
  label: string
  noun: string
  groupLabel: string
  number: ReactNode
  /** Classe del bordo colorato. */
  border: string
  /** Comandi ai lati della maniglia (es. cestino e Ricarica). */
  before?: ReactNode
  after?: ReactNode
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
    setPreview(clamp(drag.current.start + delta))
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
    <span className={`${styles.scrub} ${border}`} role="group" aria-label={groupLabel}>
      {before}
      <span
        className={preview !== null ? styles.handleActive : styles.handle}
        role="slider"
        tabIndex={0}
        aria-label={`Trascina per cambiare ${noun} ${label}`}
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
      {after}
    </span>
  )
}
