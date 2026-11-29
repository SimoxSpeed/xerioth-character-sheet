import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'

/** Oltre questi pixel in orizzontale (e più che in verticale) è uno scorrimento della riga. */
const SWIPE_START = 10
/** Rilasciando oltre questa distanza parte l'azione. */
export const SWIPE_THRESHOLD = 80
/** La riga non va oltre questa distanza. */
const SWIPE_MAX = 140
const LONG_PRESS_MS = 450

/** Elementi su cui il dito non avvia né scorrimento né pressione lunga. */
const NO_GESTURE = 'input, textarea, select, [role="slider"]'

interface Options {
  /** Scorrendo verso sinistra; undefined = niente azione (la riga oppone resistenza). */
  onSwipeLeft?: () => void
  /** Scorrendo verso destra. */
  onSwipeRight?: () => void
  /** Pressione lunga: dove si è premuto. */
  onLongPress: (point: { x: number; y: number }) => void
}

interface Touch {
  id: number
  x0: number
  y0: number
  mode: 'pending' | 'swipe'
  timer: number
}

/**
 * Gesti della riga su schermi touch (il mouse non li usa): scorrimento laterale con azione al rilascio
 * oltre la soglia (solo se c'è un'azione almeno da un lato), pressione lunga. Dopo un gesto il clic che segue non apre il dettaglio né preme pulsanti.
 */
export function useRowGestures({ onSwipeLeft, onSwipeRight, onLongPress }: Options) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const touch = useRef<Touch | null>(null)
  const offsetRef = useRef(0)
  const suppressClick = useRef(false)

  function move(next: number) {
    offsetRef.current = next
    setOffset(next)
  }

  function reset() {
    if (touch.current) window.clearTimeout(touch.current.timer)
    touch.current = null
    setDragging(false)
    move(0)
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    suppressClick.current = false
    if (event.pointerType === 'mouse') return
    if (event.target instanceof Element && event.target.closest(NO_GESTURE)) return
    const point = { x: event.clientX, y: event.clientY }
    const timer = window.setTimeout(() => {
      if (touch.current?.mode !== 'pending') return
      suppressClick.current = true
      touch.current = null
      onLongPress(point)
    }, LONG_PRESS_MS)
    touch.current = { id: event.pointerId, x0: point.x, y0: point.y, mode: 'pending', timer }
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const t = touch.current
    if (!t || event.pointerId !== t.id) return
    const dx = event.clientX - t.x0
    const dy = event.clientY - t.y0
    if (t.mode === 'pending') {
      const canSwipe = !!onSwipeLeft || !!onSwipeRight
      if (canSwipe && Math.abs(dx) > SWIPE_START && Math.abs(dx) > Math.abs(dy)) {
        window.clearTimeout(t.timer)
        t.mode = 'swipe'
        setDragging(true)
        event.currentTarget.setPointerCapture(event.pointerId)
      } else if (Math.abs(dx) > SWIPE_START || Math.abs(dy) > SWIPE_START) {
        // Scorre la lista (o la riga non scorre): niente gesto
        window.clearTimeout(t.timer)
        touch.current = null
        return
      } else return
    }
    // Senza azione da quel lato la riga si muove poco, come una molla
    const free = dx < 0 ? !!onSwipeLeft : !!onSwipeRight
    const next = free ? dx : dx / 4
    move(Math.max(-SWIPE_MAX, Math.min(SWIPE_MAX, next)))
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const t = touch.current
    if (!t || event.pointerId !== t.id) return
    if (t.mode === 'swipe') {
      suppressClick.current = true
      const final = offsetRef.current
      if (final <= -SWIPE_THRESHOLD) onSwipeLeft?.()
      else if (final >= SWIPE_THRESHOLD) onSwipeRight?.()
    }
    reset()
  }

  // Il clic che chiude un gesto non deve fare altro
  function onClickCapture(event: MouseEvent) {
    if (!suppressClick.current) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return {
    offset,
    dragging,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: reset, onClickCapture },
  }
}
