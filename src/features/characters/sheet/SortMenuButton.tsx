import { useState } from 'react'
import type { SortDirection } from '../../../game/rules'
import { ActionMenu, useMenuButton, type ActionMenuAnchor, type ActionMenuItem } from '../../../components/ActionMenu'
import {
  SortIcon,
  SortNameDownIcon,
  SortNameUpIcon,
  SortValueDownIcon,
  SortValueUpIcon,
  type LucideIcon,
} from '../../../components/icons'

/** Criterio e verso, come nel DB (`*_sort_by`, `*_sort_direction`); "custom" = Personalizzato (sort_order), senza verso. */
export interface SortChoice<K extends string> {
  by: K
  direction: SortDirection
}

interface Props<K extends string> {
  /** Criteri nell'ordine del menu, "custom" per primo; "name" = alfabetico. */
  labels: Record<K, string>
  sort: SortChoice<K>
  onChange: (next: SortChoice<K>) => void
  /** Es. "Ordina miracoli", "Ordina Abilità": nome del menu e inizio dell'etichetta del pulsante. */
  menuLabel: string
  /** Solo l'icona (il tastino tondo dei gruppi di Capacità e Inventario); il criterio resta nel tooltip. */
  compact?: boolean
  /** Voci in cima al menu, prima dei criteri (es. la casella "Equipaggiati in cima" dell'Inventario). */
  extras?: ActionMenuItem[]
  className?: string
}

const DIRECTION_LABELS: Record<SortDirection, string> = { asc: 'Crescente', desc: 'Decrescente' }

/** Il verso nella freccia dell'icona: su = crescente, giù = decrescente; A-Z solo per l'alfabetico. */
function sortIcon(by: string, direction: SortDirection): LucideIcon {
  if (by === 'custom') return SortIcon
  if (by === 'name') return direction === 'desc' ? SortNameDownIcon : SortNameUpIcon
  return direction === 'desc' ? SortValueDownIcon : SortValueUpIcon
}

/**
 * Ordinamento (sezioni dei Poteri, gruppi delle Capacità e dell'Inventario): pulsante col criterio attivo e menu con una riga per criterio.
 * Sulla riga attiva il verso tra parentesi, "Livello (Decrescente)"; cliccarla lo inverte,
 * un altro criterio parte crescente. Personalizzato non ha verso.
 */
export function SortMenuButton<K extends string>({ labels, sort, onChange, menuLabel, compact, extras = [], className }: Props<K>) {
  const [menu, setMenu] = useState<ActionMenuAnchor | null>(null)
  // Un nuovo clic col menu aperto lo chiude
  const toggle = useMenuButton(menu !== null, (element) => setMenu({ element }))

  const Icon = sortIcon(sort.by, sort.direction)
  const full = sort.by === 'custom' ? labels[sort.by] : `${labels[sort.by]} (${DIRECTION_LABELS[sort.direction]})`

  const items: ActionMenuItem[] = (Object.keys(labels) as K[]).map((by, index) => {
    const active = by === sort.by
    return {
      key: by,
      label: active ? full : labels[by],
      icon: sortIcon(by, active ? sort.direction : 'asc'),
      checked: active,
      // Dopo le voci in cima, e dopo Personalizzato (i criteri con un verso)
      separated: index === 1 || (index === 0 && extras.length > 0),
      onSelect: () => {
        if (!active) onChange({ by, direction: 'asc' })
        else if (by !== 'custom') onChange({ by, direction: sort.direction === 'asc' ? 'desc' : 'asc' })
      },
    }
  })

  return (
    <>
      <button
        type="button"
        className={`btn ${className ?? ''}`}
        aria-label={`${menuLabel}: ${full}`}
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        title={`Ordina: ${full}`}
        {...toggle}
      >
        <Icon aria-hidden />
        {!compact && <> {full}</>}
      </button>
      {menu && (
        <ActionMenu
          label={menuLabel}
          anchor={menu}
          onClose={() => setMenu(null)}
          items={[...extras, ...items]}
        />
      )}
    </>
  )
}
