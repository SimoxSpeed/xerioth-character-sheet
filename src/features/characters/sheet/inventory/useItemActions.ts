import { useConfirm } from '../../../../components/confirm'
import { useToast } from '../../../../components/Toast'
import {
  AskIcon,
  AtHandIcon,
  ChargesIcon,
  DeleteIcon,
  EditIcon,
  EquipIcon,
  RechargeIcon,
  UnequipIcon,
  UseIcon,
  type LucideIcon,
} from '../../../../components/icons'
import type { ActionMenuItem } from '../../../../components/ActionMenu'
import {
  canUseItem,
  consumeItemPatch,
  hasCharges,
  isDischarged,
  rechargeItemPatch,
} from '../../../../game/rules'
import { useDeleteItem, useUpdateItem, type CharacterSheet, type ItemRow } from '../../api'

/** Azione principale della riga (un'icona): Usa se c'è, altrimenti Equipaggia / Disequipaggia. */
export interface PrimaryAction {
  kind: 'use' | 'equip' | 'unequip'
  label: string
  icon: LucideIcon
  /** Usa di un oggetto a cariche: fulmine, in blu come le cariche. */
  charges: boolean
  run: () => void
  disabled: boolean
}

/**
 * Azioni di un oggetto dell'inventario, comuni alla riga, al menu "⋯",
 * allo scorrimento su telefono e al riquadro "A portata di mano".
 */
export function useItemActions(sheet: CharacterSheet, item: ItemRow) {
  const update = useUpdateItem(sheet.id)
  const remove = useDeleteItem(sheet.id)
  const confirm = useConfirm()
  const toast = useToast()

  const charged = hasCharges(item)
  const discharged = isDischarged(item)
  const usePatch = consumeItemPatch(item)
  // Usa dal tipo o dalle cariche, Equipaggia dal campo Equipaggiabile: la categoria non c'entra
  const showUse = canUseItem(item) && !discharged
  const canEquip = item.equippable
  const remaining = item.charges_remaining ?? 0
  const canRecharge = charged && (item.charges_total === null || remaining < item.charges_total)

  function use() {
    if (!usePatch) return
    const before = { quantity: item.quantity, charges_remaining: item.charges_remaining }
    update.mutate({ id: item.id, patch: usePatch })
    toast({ message: `${item.name}: usato`, undo: () => update.mutate({ id: item.id, patch: before }) })
  }

  function toggleEquip() {
    update.mutate({ id: item.id, patch: { equipped: !item.equipped } })
  }

  function toggleAtHand() {
    update.mutate({ id: item.id, patch: { at_hand: !item.at_hand } })
  }

  /** Residue al totale, con Annulla; senza totale chiama `writeCharges` (si scrivono a mano). */
  function recharge(writeCharges?: () => void) {
    const patch = rechargeItemPatch(item)
    if (!patch) {
      writeCharges?.()
      return
    }
    const before = { charges_remaining: item.charges_remaining }
    update.mutate({ id: item.id, patch })
    toast({ message: `${item.name}: ricaricato`, undo: () => update.mutate({ id: item.id, patch: before }) })
  }

  async function confirmDelete() {
    if (await confirm({ title: `Rimuovere "${item.name}"?`, confirmLabel: 'Rimuovi' })) remove.mutate(item.id)
  }

  const equipLabel = item.equipped ? 'Disequipaggia' : 'Equipaggia'
  const equipIcon = item.equipped ? UnequipIcon : EquipIcon
  // Usa: la mano; per gli oggetti a cariche il fulmine delle cariche
  const useIcon = charged ? ChargesIcon : UseIcon
  const primary: PrimaryAction | null = showUse
    ? { kind: 'use', label: 'Usa', icon: useIcon, charges: charged, run: use, disabled: !usePatch }
    : canEquip
      ? {
          kind: item.equipped ? 'unequip' : 'equip',
          label: equipLabel,
          icon: equipIcon,
          charges: false,
          run: toggleEquip,
          disabled: false,
        }
      : null

  /** Voci del menu "⋯": tutte le azioni, anche quella già nella riga (il tiro no: ha il suo dado). */
  function menuItems({ onEdit, onAsk, writeCharges }: { onEdit: () => void; onAsk: () => void; writeCharges?: () => void }) {
    const items: ActionMenuItem[] = []
    if (showUse && usePatch) items.push({ key: 'use', label: 'Usa', icon: useIcon, onSelect: use })
    if (canEquip) items.push({ key: 'equip', label: equipLabel, icon: equipIcon, onSelect: toggleEquip })
    if (canRecharge) {
      items.push({
        key: 'recharge',
        label: 'Ricarica',
        icon: RechargeIcon,
        hint: item.charges_total === null ? undefined : `${remaining} → ${item.charges_total}`,
        onSelect: () => recharge(writeCharges),
      })
    }
    items.push(
      {
        key: 'at-hand',
        label: item.at_hand ? 'Togli da portata di mano' : 'Metti a portata di mano',
        icon: AtHandIcon,
        onSelect: toggleAtHand,
      },
      { key: 'edit', label: 'Modifica', icon: EditIcon, onSelect: onEdit, separated: true },
      { key: 'ask', label: 'Domanda al Master', icon: AskIcon, onSelect: onAsk },
      { key: 'delete', label: 'Elimina', icon: DeleteIcon, onSelect: confirmDelete, danger: true, separated: true },
    )
    return items
  }

  return {
    charged,
    discharged,
    showUse,
    canEquip,
    usePatch,
    primary,
    use,
    toggleEquip,
    toggleAtHand,
    recharge,
    confirmDelete,
    menuItems,
    update,
  }
}
