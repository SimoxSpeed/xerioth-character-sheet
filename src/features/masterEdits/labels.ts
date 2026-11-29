import type { Json } from '../../lib/database.types'
import { ATTRIBUTES, type AttributeKey } from '../../game/data/attributes'
import { RESOURCES, type ResourceKey } from '../../game/data/classes'
import { ITEM_SECTIONS, ITEM_TYPE_BY_KEY, isItemTypeKey } from '../../game/data/items'
import { getCatalog } from '../catalog/store'
import type { EditTarget, MasterEdit } from './api'

export const EDIT_TARGET_LABELS: Record<EditTarget, string> = {
  character: 'Personaggio',
  class: 'Classe',
  attribute: 'Caratteristica',
  resource: 'Risorsa',
  skill: 'Capacità',
  power: 'Potere',
  item: 'Oggetto',
  item_category: 'Categoria',
  xp: 'Esperienza',
}

const FIELD_LABELS: Record<string, string> = {
  // Personaggio
  name: 'Nome',
  race_key: 'Razza',
  alignment_key: 'Allineamento',
  age: 'Età',
  height_cm: 'Altezza',
  weight_kg: 'Peso',
  eyes: 'Occhi',
  skin: 'Pelle',
  hair: 'Capelli',
  level: 'Livello',
  hp_bonus: 'Bonus PF',
  temp_hp: 'PF temporanei',
  damage_taken: 'Danni',
  madness_points: 'Follia',
  fate_points: 'Fato',
  gold: 'Oro',
  portrait_url: 'Ritratto',
  background: 'Storia',
  // Classi
  class_key: 'Classe',
  deity_key: 'Divinità',
  element_key: 'Elemento',
  patron: 'Patrono',
  // Caratteristiche, risorse
  value: 'Valore',
  advancement: 'Avanzamento',
  current: 'Attuale',
  max: 'Massimo',
  // Capacità e poteri
  skill_key: 'Capacità',
  custom_name: 'Nome',
  attribute: 'Caratteristica',
  is_maxed: 'MAX',
  description: 'Descrizione',
  kind: 'Tipo',
  acquisition_level: 'Acquisizione',
  range: 'Raggio',
  area: 'Area',
  cast_time: 'Tempo di lancio',
  cost: 'Costo',
  duration: 'Durata',
  is_special: 'Speciale',
  success_die: 'Dado riuscita',
  success_target: 'Riuscita',
  granted_by: 'Concesso da',
  // Oggetti
  item_type: 'Tipo',
  section: 'Categoria',
  category_id: 'Categoria',
  icon: 'Icona',
  behavior: 'Comportamento',
  equipped: 'In uso',
  quantity: 'Quantità',
  charges_remaining: 'Cariche',
  charges_total: 'Cariche totali',
  notes: 'Note',
  at_hand: 'A portata di mano',
  equippable: 'Equipaggiabile',
  skill_id: 'Capacità del tiro',
  roll_attribute: 'Caratteristica del tiro',
}

export const ACTION_LABELS: Record<MasterEdit['action'], string> = {
  insert: 'Aggiunto',
  update: 'Modificato',
  delete: 'Eliminato',
}

/** Nome dell'elemento modificato ("Corrosione", "Costituzione", "Punti Spirito"…). */
export function editTargetName(edit: MasterEdit): string {
  const label = edit.target_label
  switch (edit.target_type) {
    case 'attribute':
      return ATTRIBUTES[label as AttributeKey]?.label ?? label
    case 'resource':
      return RESOURCES[label as ResourceKey]?.label ?? label
    case 'skill':
      return getCatalog().skill(label)?.name ?? label
    case 'class':
      return getCatalog().klass(label)?.name ?? label
    case 'xp':
      return 'Esperienza'
    default:
      return label
  }
}

/** Nome leggibile di una colonna ("damage_taken" → "Danni"). */
export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field
}

/** "Livello", "Danni", oppure l'azione per aggiunte ed eliminazioni. */
export function editFieldName(edit: MasterEdit): string {
  if (edit.action !== 'update' || !edit.field) return ACTION_LABELS[edit.action]
  return FIELD_LABELS[edit.field] ?? edit.field
}

/** Valore leggibile: chiavi tradotte, booleani in Sì/No, numeri all'italiana. */
export function editValue(field: string | null, value: Json | null): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Sì' : 'No'
  if (typeof value === 'number') return value.toLocaleString('it-IT')
  if (typeof value !== 'string') return JSON.stringify(value)
  switch (field) {
    case 'race_key':
      return getCatalog().race(value)?.name ?? value
    case 'alignment_key':
      return getCatalog().alignment(value)?.name ?? value
    case 'attribute':
    case 'roll_attribute':
      return ATTRIBUTES[value as AttributeKey]?.label ?? value
    case 'class_key':
      return getCatalog().klass(value)?.name ?? value
    case 'deity_key':
      return getCatalog().deity(value)?.name ?? value
    case 'element_key':
      return getCatalog().element(value)?.name ?? value
    case 'skill_key':
      return getCatalog().skill(value)?.name ?? value
    case 'item_type':
      return isItemTypeKey(value) ? ITEM_TYPE_BY_KEY[value].label : value
    case 'section':
      return ITEM_SECTIONS.find((s) => s.key === value)?.label ?? value
    case 'behavior':
      // Comportamento delle categorie (tolto): resta nello storico delle modifiche
      return ({ equip: 'Equipaggia', consume: 'Usa', none: 'Nessuno' } as Record<string, string>)[value] ?? value
    case 'category_id':
      return 'Categoria personalizzata'
    case 'skill_id':
      return 'Capacità del personaggio'
    default:
      return value.length > 120 ? `${value.slice(0, 120)}…` : value
  }
}

/** Una riga riassuntiva: "Danni 81 → 96", "Aggiunto", "Esperienza +500". */
export function editChange(edit: MasterEdit): string {
  if (edit.target_type === 'xp' && edit.action === 'insert' && typeof edit.new_value === 'number') {
    return `${edit.new_value > 0 ? '+' : ''}${edit.new_value.toLocaleString('it-IT')}`
  }
  if (edit.action !== 'update') return ''
  return `${editValue(edit.field, edit.old_value)} → ${editValue(edit.field, edit.new_value)}`
}
