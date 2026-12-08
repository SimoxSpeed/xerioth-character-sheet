import { useLayoutEffect, useRef } from 'react'
import { ProgressBar } from './ProgressBar'
import styles from './XeriothLoader.module.less'

/**
 * Caricamento: la "X" di Xerioth con sotto la barra degli avanzamenti che scorre, al centro della pagina.
 * `inline`: al centro del riquadro che lo contiene, dove il centro della pagina è occupato (es. card dei Tiri).
 */
export function XeriothLoader({ inline = false }: { inline?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  // Tutti i loader allo stesso passo, sull'orologio della pagina: due sovrapposti coincidono
  // e, quando uno prende il posto dell'altro, il tratto prosegue invece di ripartire
  useLayoutEffect(() => {
    for (const animation of ref.current?.getAnimations({ subtree: true }) ?? []) animation.startTime = 0
  }, [])

  return (
    <div ref={ref} className={inline ? styles.inline : styles.loader} role="status">
      <div className={styles.mark}>
        <span className={styles.x} aria-hidden>
          X
        </span>
        <ProgressBar label="Caricamento" />
      </div>
    </div>
  )
}
