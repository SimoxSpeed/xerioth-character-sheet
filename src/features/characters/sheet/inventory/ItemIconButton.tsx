import { useEffect, useId, useRef, useState } from 'react'
import { IconPicker } from '../../../../components/IconPicker'
import { UndoIcon, itemIcon } from '../../../../components/icons'
import styles from './ItemIconButton.module.less'

interface Props {
  /** Icona scelta; null = quella predefinita (fallback). */
  value: string | null
  /** Icona predefinita (es. quella del tipo): "Icona predefinita" in cima la ripristina. Senza, si sceglie e basta. */
  fallback?: { icon: string; label: string }
  onChange: (icon: string | null) => void
}

const WIDTH = 380
const GAP = 4
const EDGE = 8

/**
 * Icona dell'oggetto, attaccata al campo Tipo: clic = scelta dell'icona in un popover,
 * con "Icona predefinita" (quella del tipo) in cima. Un puntino segna l'icona personalizzata.
 */
export function ItemIconButton({ value, fallback, onChange }: Props) {
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  // Clic sul pulsante a popover aperto: lo chiude (il light dismiss lo riaprirebbe)
  const openAtPointerDown = useRef(false)
  const [open, setOpen] = useState(false)
  const current = value ?? fallback?.icon ?? 'Box'
  const Icon = itemIcon(current)
  const FallbackIcon = itemIcon(fallback?.icon ?? 'Box')

  useEffect(() => {
    const popover = popoverRef.current
    if (!popover) return
    const onBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'open') return
      const box = buttonRef.current?.getBoundingClientRect()
      if (!box) return
      const width = Math.min(WIDTH, window.innerWidth - 2 * EDGE)
      const below = window.innerHeight - box.bottom - EDGE
      const up = below < 300 && box.top > below
      popover.style.width = `${width}px`
      popover.style.left = `${Math.max(EDGE, Math.min(box.left, window.innerWidth - width - EDGE))}px`
      popover.style.top = up ? 'auto' : `${box.bottom + GAP}px`
      popover.style.bottom = up ? `${window.innerHeight - box.top + GAP}px` : 'auto'
    }
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open'
      setOpen(isOpen)
      if (isOpen) popover.querySelector('input')?.focus()
    }
    popover.addEventListener('beforetoggle', onBeforeToggle)
    popover.addEventListener('toggle', onToggle)
    return () => {
      popover.removeEventListener('beforetoggle', onBeforeToggle)
      popover.removeEventListener('toggle', onToggle)
    }
  }, [])

  function choose(icon: string | null) {
    onChange(fallback && icon === fallback.icon ? null : icon)
    popoverRef.current?.hidePopover()
    buttonRef.current?.focus()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-icons`}
        aria-label={value && fallback ? 'Icona personalizzata: cambia' : 'Cambia icona'}
        title="Cambia icona"
        onPointerDown={() => {
          openAtPointerDown.current = popoverRef.current?.matches(':popover-open') ?? false
        }}
        onClick={() => {
          if (openAtPointerDown.current) return
          popoverRef.current?.showPopover()
        }}
      >
        <Icon aria-hidden />
        {value && fallback && <span className={styles.custom} aria-hidden />}
      </button>
      <div ref={popoverRef} id={`${id}-icons`} popover="auto" className={styles.popover} role="dialog" aria-label="Icona">
        {fallback && (
          <button
            type="button"
            className={value ? styles.default : styles.defaultActive}
            aria-pressed={!value}
            onClick={() => choose(null)}
          >
            <UndoIcon aria-hidden className={styles.undo} />
            Icona predefinita
            <span className={styles.defaultType}>
              <FallbackIcon aria-hidden /> {fallback.label || 'del tipo'}
            </span>
          </button>
        )}
        <IconPicker value={current} onChange={choose} label="Icona" />
      </div>
    </>
  )
}
