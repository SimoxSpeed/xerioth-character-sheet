import type { CSSProperties } from 'react'
import type { experienceStatus } from '../../../game/rules'
import { ProgressBar } from '../../../components/ProgressBar'
import styles from './XpBar.module.less'

/** Bollicine della barra verde: sparse lungo la barra, ognuna col suo ritmo. */
const FIZZ_BUBBLES: CSSProperties[] = Array.from({ length: 6 }, (_, i) => ({
  left: `${8 + i * 14 + (i % 2) * 4}%`,
  animationDelay: `${((i * 0.37) % 1.8).toFixed(2)}s`,
}))

/**
 * Barra dell'esperienza del livello. Quando si può salire di livello è verde e frizzante
 * (bollicine che salgono e svaniscono): niente badge, lo dice la barra.
 */
export function XpBar({ status }: { status: ReturnType<typeof experienceStatus> }) {
  return (
    <span className={styles.bar}>
      <ProgressBar
        label="Esperienza del livello"
        value={status.inLevel}
        max={status.nextLevelCost}
        tone={status.canLevelUp ? 'success' : 'xp'}
      />
      {status.canLevelUp && FIZZ_BUBBLES.map((style, i) => <i key={i} className={styles.bubble} style={style} aria-hidden />)}
    </span>
  )
}
