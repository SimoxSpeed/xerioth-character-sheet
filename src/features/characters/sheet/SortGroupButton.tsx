import { useState } from 'react'
import { alphabeticalSortOrders, type AlphabeticalOrder } from '../../../game/rules'
import { ActionMenu, useMenuButton, type ActionMenuAnchor } from '../../../components/ActionMenu'
import { SortAscIcon, SortDescIcon, SortIcon } from '../../../components/icons'

interface Props<T> {
  /** Nome del gruppo, nella conferma e nell'etichetta. */
  groupLabel: string
  /** Tutte le righe del gruppo, non solo quelle trovate dalla ricerca. */
  rows: readonly T[]
  /** "oggetti", "capacità": nella conferma. */
  noun: string
  /** Salva i sort_order cambiati. */
  onReorder: (orders: { id: string; sort_order: number }[]) => void
  className?: string
}

/**
 * Tastino "Riordina" di un gruppo (Inventario, Capacità): menu A-Z / Z-A, conferma, poi salva
 * il nuovo ordine. Disabilitato con meno di due righe.
 */
export function SortGroupButton<T extends { id: string; name: string; equipped?: boolean; sort_order: number }>({
  groupLabel,
  rows,
  noun,
  onReorder,
  className,
}: Props<T>) {
  const [menu, setMenu] = useState<ActionMenuAnchor | null>(null)
  // Un nuovo clic col menu aperto lo chiude
  const toggle = useMenuButton(menu !== null, (element) => setMenu({ element }))

  function sort(order: AlphabeticalOrder) {
    const direction = order === 'asc' ? 'dalla A alla Z' : 'dalla Z alla A'
    if (!window.confirm(`Riordinare ${rows.length} ${noun} di ${groupLabel} ${direction}?`)) return
    const current = new Map(rows.map((r) => [r.id, r.sort_order]))
    const changed = alphabeticalSortOrders(rows, order).filter((o) => current.get(o.id) !== o.sort_order)
    if (changed.length > 0) onReorder(changed)
  }

  return (
    <>
      <button
        type="button"
        className={`btn ${className ?? ''}`}
        aria-label={`Riordina ${groupLabel}`}
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        title="Riordina"
        disabled={rows.length < 2}
        {...toggle}
      >
        <SortIcon aria-hidden />
      </button>
      {menu && (
        <ActionMenu
          label={`Riordina ${groupLabel}`}
          anchor={menu}
          onClose={() => setMenu(null)}
          items={[
            { key: 'asc', label: 'Ordine alfabetico A-Z', icon: SortAscIcon, onSelect: () => sort('asc') },
            { key: 'desc', label: 'Ordine alfabetico Z-A', icon: SortDescIcon, onSelect: () => sort('desc') },
          ]}
        />
      )}
    </>
  )
}
