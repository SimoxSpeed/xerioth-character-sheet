import { useEffect, useState, type ReactNode, type TransitionEvent } from 'react'
import styles from './Collapse.module.less'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Contenuto che si apre scendendo e si chiude risalendo (altezza animata), spingendo giù ciò che sta sotto.
 * Chiuso non è nella pagina; durante la chiusura resta finché l'animazione non finisce.
 * Con il movimento ridotto si apre e si chiude di colpo.
 */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  // mounted: nella pagina; expanded: alla sua altezza piena; settled: aperto e fermo (niente ritaglio)
  const [mounted, setMounted] = useState(open)
  const [expanded, setExpanded] = useState(open)
  const [settled, setSettled] = useState(open)

  useEffect(() => {
    if (open) {
      setMounted(true)
      if (prefersReducedMotion()) {
        setExpanded(true)
        setSettled(true)
        return
      }
      // Due fotogrammi: prima si disegna chiuso, poi parte l'apertura
      let second = 0
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setExpanded(true))
      })
      return () => {
        cancelAnimationFrame(first)
        cancelAnimationFrame(second)
      }
    }
    setSettled(false)
    setExpanded(false)
    if (prefersReducedMotion()) setMounted(false)
  }, [open])

  function onTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (open) setSettled(true)
    else setMounted(false)
  }

  if (!mounted) return null
  return (
    <div
      className={`${styles.collapse} ${expanded ? styles.expanded : ''} ${settled ? styles.settled : ''}`}
      onTransitionEnd={onTransitionEnd}
    >
      <div className={styles.inner}>{children}</div>
    </div>
  )
}
