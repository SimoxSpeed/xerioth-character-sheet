import { useMemo } from 'react'
import { SearchSelect } from '../../../components/SearchSelect'
import { CloseIcon } from '../../../components/icons'
import { useCatalog } from '../../catalog/store'

interface Props {
  value: string | null
  onChange: (key: string | null) => void
  /** In linea nel testo (intestazione del PC) o come campo (drawer del telefono). */
  inline?: boolean
}

/** Razza del personaggio: select con ricerca, raggruppata per famiglia come nella creazione. */
export function RaceSelect({ value, onChange, inline }: Props) {
  const catalog = useCatalog()
  const groups = useMemo(
    () =>
      catalog.raceFamilies.map((f) => ({
        label: f.name,
        options: catalog.races.filter((r) => r.familyKey === f.key).map((r) => ({ key: r.key, label: r.name })),
      })),
    [catalog],
  )
  return (
    <SearchSelect
      label="Razza"
      placeholder="Razza non indicata"
      value={value}
      onChange={(key) => key !== value && onChange(key)}
      groups={groups}
      inline={inline}
    />
  )
}

/** Allineamento (facoltativo, come nella creazione): "Nessuno" in fondo all'elenco lo toglie. */
export function AlignmentSelect({ value, onChange, inline }: Props) {
  const catalog = useCatalog()
  const groups = useMemo(
    () => [{ label: 'Allineamento', options: catalog.alignments.map((a) => ({ key: a.key, label: a.name })) }],
    [catalog],
  )
  return (
    <SearchSelect
      label="Allineamento"
      placeholder="—"
      value={value}
      onChange={(key) => key !== value && onChange(key)}
      groups={groups}
      inline={inline}
      action={value ? { label: 'Nessuno', icon: CloseIcon, onSelect: () => onChange(null) } : undefined}
    />
  )
}
