import { useMenuButton } from '../../../components/ActionMenu'
import { DiceIcon, MoreIcon } from '../../../components/icons'
import styles from './RowActions.module.less'

/** Dado della riga: apre il pannello del tiro, senza tirare. */
export function RowDice({ label, title, onClick }: { label: string; title?: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.dice} aria-label={label} title={title ?? label} onClick={onClick}>
      <DiceIcon aria-hidden />
    </button>
  )
}

/** "⋯": menu della riga (anche clic destro e pressione lunga). */
export function RowMore({ name, open, onOpen }: { name: string; open: boolean; onOpen: (element: HTMLElement) => void }) {
  // Un nuovo clic col menu aperto lo chiude
  const toggle = useMenuButton(open, onOpen)
  return (
    <button
      type="button"
      className={styles.more}
      aria-label={`Azioni ${name}`}
      aria-haspopup="menu"
      aria-expanded={open}
      title="Azioni"
      {...toggle}
    >
      <MoreIcon aria-hidden />
    </button>
  )
}

/** Posto vuoto (niente tiro o niente azione): tiene le icone in colonna da una riga all'altra. */
export function RowSlot() {
  return <span className={styles.slot} aria-hidden />
}
