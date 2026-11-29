import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import type { ActionMenuAnchor } from '../../../components/ActionMenu'
import { useRowGestures } from './useRowGestures'

/** Controlli dentro la riga: il loro clic non apre il dettaglio. */
export const ROW_CONTROLS = 'button, input, select, textarea, a, label, [role="slider"]'

interface Options {
  /** Spazio sulla riga: pannello del tiro; undefined = niente tiro. */
  onRoll?: () => void
  /** Telefono, scorrendo la riga verso sinistra / destra. */
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
}

/**
 * Riga di una lista della scheda (Inventario, Capacità, Poteri):
 * clic sulla riga = dettaglio, subito, tranne sui suoi controlli; Invio = dettaglio, Spazio = pannello del tiro;
 * clic destro e pressione lunga = menu "⋯"; su telefono anche lo scorrimento laterale, se c'è un'azione.
 */
export function useSheetRow({ onRoll, onSwipeLeft, onSwipeRight }: Options = {}) {
  const [expanded, setExpanded] = useState(false)
  const [menu, setMenu] = useState<ActionMenuAnchor | null>(null)
  const cellsRef = useRef<HTMLDivElement>(null)
  const lastPointer = useRef<string>('mouse')

  const gestures = useRowGestures({ onSwipeLeft, onSwipeRight, onLongPress: (point) => setMenu(point) })

  const toggle = () => setExpanded((v) => !v)

  // Clic sulla riga = freccia, subito; non sui controlli della riga né dopo aver selezionato del testo
  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest(ROW_CONTROLS)) return
    if (window.getSelection()?.toString()) return
    toggle()
  }

  // Clic ripetuti in fretta non selezionano la parola sotto il puntatore (trascinando si seleziona ancora)
  function onMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.detail < 2) return
    if (event.target instanceof Element && event.target.closest('input, textarea')) return
    event.preventDefault()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter') {
      event.preventDefault()
      toggle()
    } else if (event.key === ' ') {
      event.preventDefault()
      onRoll?.()
    }
  }

  // Clic destro (o tasto Menu): lo stesso menu del "⋯". Al tocco ci pensa la pressione lunga.
  function onContextMenu(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest('input, textarea')) return
    event.preventDefault()
    if (lastPointer.current !== 'mouse') return
    const fromKeyboard = event.clientX === 0 && event.clientY === 0
    setMenu(fromKeyboard && cellsRef.current ? { element: cellsRef.current } : { x: event.clientX, y: event.clientY })
  }

  return {
    expanded,
    toggle,
    menu,
    openMenu: (element: HTMLElement) => setMenu({ element }),
    closeMenu: () => setMenu(null),
    gestures,
    /** Sul contenitore della riga (celle e freccia). */
    rowProps: {
      onPointerDownCapture: (event: PointerEvent) => {
        lastPointer.current = event.pointerType
      },
      onContextMenu,
      ...gestures.handlers,
    },
    /** Sulle celle: la parte della riga che apre il dettaglio. */
    cellsProps: {
      ref: cellsRef,
      role: 'button',
      tabIndex: 0,
      'aria-expanded': expanded,
      onClick,
      onMouseDown,
      onKeyDown,
    },
  }
}
