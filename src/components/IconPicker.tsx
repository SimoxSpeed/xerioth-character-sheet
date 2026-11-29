import { useMemo, useState } from 'react'
import { ITEM_ICON_GROUPS, type ItemIconName } from '../game/data/items'
import { normalizeSearch as normalize } from '../lib/search'
import { ITEM_ICONS, SearchIcon } from './icons'
import styles from './IconPicker.module.less'

interface IconPickerProps {
  value: string
  onChange: (name: ItemIconName) => void
  label: string
}

/** Icone dell'inventario divise per gruppo, con ricerca per nome (italiano o lucide); quella scelta è evidenziata. */
export function IconPicker({ value, onChange, label }: IconPickerProps) {
  const [search, setSearch] = useState('')

  const groups = useMemo(() => {
    const term = normalize(search.trim())
    return ITEM_ICON_GROUPS.map((group) => ({
      label: group.label,
      icons: group.icons.filter(([name, iconLabel]) => !term || normalize(`${iconLabel} ${name}`).includes(term)),
    })).filter((group) => group.icons.length > 0)
  }, [search])

  return (
    <div className={styles.picker}>
      {/* Ricerca discreta: lente e linea sotto, filtra la griglia */}
      <label className={styles.search}>
        <SearchIcon aria-hidden />
        <input
          type="search"
          placeholder="Cerca icona…"
          aria-label={`Cerca ${label.toLowerCase()}`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          // Dentro un form: Invio non deve salvare
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        />
      </label>
      <div className={styles.scroll} role="radiogroup" aria-label={label}>
        {groups.map((group) => (
          <div key={group.label} className={styles.group} role="group" aria-label={group.label}>
            <span className={styles.groupLabel}>{group.label}</span>
            <div className={styles.grid}>
              {group.icons.map(([name, iconLabel]) => {
                const Icon = ITEM_ICONS[name]
                const selected = name === value
                return (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={iconLabel}
                    title={iconLabel}
                    className={selected ? styles.selected : styles.icon}
                    onClick={() => onChange(name)}
                  >
                    <Icon aria-hidden />
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        {groups.length === 0 && <p className={styles.empty}>Nessuna icona</p>}
      </div>
    </div>
  )
}
