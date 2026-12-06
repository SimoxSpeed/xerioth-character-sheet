import {
  ITEM_SECTION_BY_KEY,
  ITEM_TYPES,
  ITEM_TYPE_BY_KEY,
  isItemTypeKey,
  type ItemSection,
  type ItemTypeKey,
} from '../data/items'

export interface ChargesLike {
  charges_remaining: number | null
  charges_total: number | null
}

export interface ConsumableLike extends ChargesLike {
  quantity: number
}

/** Ha cariche (residue o totali compilate). */
export function hasCharges(item: ChargesLike): boolean {
  return item.charges_remaining !== null || item.charges_total !== null
}

/** Oggetto a cariche senza più cariche residue: niente "Usa", al suo posto Ricarica (e il cestino). */
export function isDischarged(item: ChargesLike): boolean {
  return hasCharges(item) && (item.charges_remaining ?? 0) <= 0
}

/**
 * Ha il pulsante "Usa": i tipi che si consumano (Pozione, Consumabile) e gli oggetti con cariche,
 * qualunque sia la categoria. Un oggetto scarico non lo mostra (vedi isDischarged).
 */
export function canUseItem(item: ChargesLike & { item_type: string }): boolean {
  return (isItemTypeKey(item.item_type) && !!ITEM_TYPE_BY_KEY[item.item_type].consumable) || hasCharges(item)
}

/**
 * Equipaggiabile da proporre: quello del tipo se lo dice (Spada sì, Pozione no), altrimenti quello
 * della categoria fissa (Equipaggiamento sì, Consumabili no). null = nessuna informazione: sceglie l'utente.
 */
export function suggestedEquippable(itemType: string | null, section: ItemSection | null): boolean | null {
  const fromType = isItemTypeKey(itemType) ? ITEM_TYPE_BY_KEY[itemType].equippable : undefined
  if (fromType !== undefined) return fromType
  return (section ? ITEM_SECTION_BY_KEY[section].equippable : undefined) ?? null
}

/**
 * Effetto del pulsante "Usa": un oggetto a cariche scala una carica residua,
 * gli altri una unità di quantità. null se non c'è niente da consumare.
 */
export function consumeItemPatch(item: ConsumableLike): { charges_remaining: number } | { quantity: number } | null {
  if (hasCharges(item)) {
    const remaining = item.charges_remaining ?? 0
    return remaining > 0 ? { charges_remaining: remaining - 1 } : null
  }
  return item.quantity > 0 ? { quantity: item.quantity - 1 } : null
}

/** Ricarica: residue riportate al totale. null se il totale manca (le residue si scrivono a mano). */
export function rechargeItemPatch(item: ChargesLike): { charges_remaining: number } | null {
  return item.charges_total === null ? null : { charges_remaining: item.charges_total }
}

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/**
 * Tipo dedotto dal nome: confronta l'inizio di ogni parola con le radici dei tipi.
 * Se il nome ne contiene più d'una vince la prima parola ("Pozione di Corno di Unicorno" → pozione).
 * null se nessuna parola corrisponde.
 */
export function guessItemType(name: string): ItemTypeKey | null {
  for (const word of normalize(name).match(/[a-z0-9]+/g) ?? []) {
    for (const type of ITEM_TYPES) {
      if (type.keywords.some((k) => word.startsWith(k))) return type.key
    }
  }
  return null
}

export type AlphabeticalOrder = 'asc' | 'desc'

const collator = new Intl.Collator('it', { sensitivity: 'base', numeric: true })

/**
 * Riordino alfabetico di un gruppo (A-Z o Z-A), con gli oggetti in uso sempre in cima
 * (A-Z anche tra loro). Restituisce il nuovo sort_order di ogni oggetto: riusa i valori
 * che il gruppo ha già, così il gruppo non si mescola con gli altri.
 * Vale anche per le capacità, che non hanno "in uso" (equipped assente).
 */
export function alphabeticalSortOrders<T extends { id: string; name: string; equipped?: boolean; sort_order: number }>(
  items: readonly T[],
  order: AlphabeticalOrder,
): { id: string; sort_order: number }[] {
  const direction = order === 'asc' ? 1 : -1
  const sorted = [...items].sort(
    (a, b) =>
      Number(b.equipped ?? false) - Number(a.equipped ?? false) || direction * collator.compare(a.name.trim(), b.name.trim()),
  )
  const slots = items.map((i) => i.sort_order).sort((a, b) => a - b)
  return sorted.map((item, index) => ({ id: item.id, sort_order: slots[index] ?? index }))
}
