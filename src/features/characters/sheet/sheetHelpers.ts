// Funzioni e costanti condivise dalle sezioni della scheda (fuori dai componenti per l'HMR).
import { getCatalog } from '../../catalog/store'
import { availableUnlocks, powerSections, type PowerSection } from '../../../game/rules'
import { ATTRIBUTES } from '../../../game/data/attributes'
import { ITEM_TYPE_BY_KEY, isItemTypeKey } from '../../../game/data/items'
import type { RollTarget } from '../../dice/DiceRoller'
import { attributeValues, type CharacterSheet, type ItemRow, type SkillRow } from '../api'

export const MASTER_OPTIONS = [
  { value: 0, label: 'Nessun maestro' },
  { value: 1, label: 'Maestro liv. 1 (+2)' },
  { value: 2, label: 'Maestro liv. 2 (+5)' },
  { value: 3, label: 'Maestro liv. 3 (+10)' },
  { value: 4, label: 'Maestro liv. 4 (+15)' },
]

export function skillDisplayName(skill: Pick<SkillRow, 'custom_name' | 'skill_key'>): string {
  return skill.custom_name || getCatalog().skill(skill.skill_key)?.name || skill.skill_key || 'Capacità'
}

/** Sezioni dei poteri del personaggio (in base alle classi e ai poteri già presenti). */
export function sheetPowerSections(sheet: CharacterSheet): PowerSection[] {
  return powerSections(
    sheet.character_classes.flatMap((c) => getCatalog().klass(c.class_key) ?? []),
    sheet.character_powers.map((p) => p.kind),
  )
}

/** Capacità di supporto che il personaggio può segnare a livello 1 (Sbloccabili, in Allenamenti). */
export function sheetUnlocks(sheet: CharacterSheet): string[] {
  const skillLevels = Object.fromEntries(sheet.character_skills.map((s) => [s.skill_key ?? '', s.level]))
  return availableUnlocks({ characterLevel: sheet.level, attributes: attributeValues(sheet), skillLevels })
}

/**
 * Etichetta e icona di un oggetto: quelle del suo tipo. L'icona personalizzata, se c'è,
 * prende il posto di quella del tipo. La categoria non c'entra: raggruppa soltanto.
 */
export function itemKind(item: Pick<ItemRow, 'item_type'> & { icon?: string | null }): { label: string; icon: string } {
  const kind = typeKind(item.item_type)
  return item.icon ? { ...kind, icon: item.icon } : kind
}

/**
 * Tiro legato a un oggetto: una capacità del personaggio oppure una caratteristica (prova di sola caratteristica).
 * `source` è ciò che si tira ("Capacità Scassinare"), `target` il tiro, col nome "Scassinare (Grimaldello)".
 */
export function itemRoll(
  sheet: Pick<CharacterSheet, 'character_skills'>,
  item: Pick<ItemRow, 'name' | 'skill_id' | 'roll_attribute'>,
): { source: { label: string; name: string }; target: RollTarget } | null {
  if (item.skill_id) {
    const skill = sheet.character_skills.find((s) => s.id === item.skill_id)
    if (!skill) return null
    const name = skillDisplayName(skill)
    return {
      source: { label: 'Capacità', name },
      target: { label: `${name} (${item.name})`, title: name, subtitle: item.name, attribute: skill.attribute, level: skill.level, isMaxed: skill.is_maxed },
    }
  }
  if (item.roll_attribute) {
    const name = ATTRIBUTES[item.roll_attribute].label
    return {
      source: { label: 'Caratteristica', name },
      target: { label: `${name} (${item.name})`, title: name, subtitle: item.name, attribute: item.roll_attribute, level: null, attributeOnly: true },
    }
  }
  return null
}

/** Etichetta e icona di un tipo predefinito, senza l'icona personalizzata. */
export function typeKind(itemType: string | null | undefined): { label: string; icon: string } {
  const type = isItemTypeKey(itemType) ? ITEM_TYPE_BY_KEY[itemType] : null
  return { label: type?.label ?? '', icon: type?.icon ?? 'Box' }
}
