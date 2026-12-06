import { describe, expect, it } from 'vitest'
import {
  castCost,
  leadingNumber,
  powerSections,
  quickCastPercent,
  scaleLeadingNumber,
  canUseItem,
  consumeItemPatch,
  guessItemType,
  hasCharges,
  isDischarged,
  suggestedEquippable,
  rechargeItemPatch,
  alphabeticalSortOrders,
} from '.'
import type { ClassDefinition } from '../catalog'

type ClassStub = Pick<ClassDefinition, 'key' | 'powers' | 'resourceKey'>
const sacerdote: ClassStub = {
  key: 'sacerdote',
  resourceKey: 'spirito',
  powers: { kind: 'miracle', label: 'Miracoli', singular: 'Miracolo', attribute: 'intelligenza' },
}
const mentalista: ClassStub = {
  key: 'mentalista',
  resourceKey: 'mente',
  powers: { kind: 'mental', label: 'Poteri mentali', singular: 'Potere mentale', attribute: 'intelligenza' },
}
const assassino: ClassStub = { key: 'assassino', resourceKey: null, powers: null }

describe('sezioni dei poteri', () => {
  it('Sacerdote → una sezione "Miracoli" con Punti Spirito', () => {
    const sections = powerSections([sacerdote])
    expect(sections).toHaveLength(1)
    expect(sections[0]).toMatchObject({ kind: 'miracle', label: 'Miracoli', resource: 'spirito' })
  })

  it('classe senza poteri → nessuna sezione', () => {
    expect(powerSections([assassino])).toEqual([])
  })

  it('multiclasse → una sezione (scheda) per classe con poteri', () => {
    const sections = powerSections([mentalista, sacerdote])
    expect(sections.map((s) => s.label)).toEqual(['Poteri mentali', 'Miracoli'])
  })

  it('due classi con miracoli (due divinità) → una sola scheda Miracoli', () => {
    const sections = powerSections([sacerdote, sacerdote])
    expect(sections).toHaveLength(1)
    expect(sections[0]!.classKeys).toHaveLength(2)
  })

  it('tipi già presenti senza classe → sezione con etichetta di default', () => {
    const sections = powerSections([assassino], ['spell'])
    expect(sections).toEqual([expect.objectContaining({ kind: 'spell', label: 'Incantesimi', classKeys: [] })])
  })
})

describe('costo e Lancio Rapido', () => {
  it('Ruba tempo (acquisizione 10, liv. 4): costo da tabella', () => {
    expect(castCost(4, 10)).not.toBeNull()
    expect(castCost(2, 3)).toBe(25)
  })

  it('numero iniziale di un testo', () => {
    expect(leadingNumber('100 / ora')).toBe(100)
    expect(leadingNumber('ND')).toBeNull()
    expect(leadingNumber('2,5')).toBe(2.5)
  })

  it('Lancio Rapido liv. 2: −35% tempo, +35% costo', () => {
    const pct = quickCastPercent(2)
    expect(pct).toBe(35)
    expect(scaleLeadingNumber('10', -pct)).toBe('6,5')
    expect(scaleLeadingNumber('100 / ora', pct)).toBe('135 / ora')
    expect(scaleLeadingNumber('Tarooth', pct)).toBeNull()
  })
})

describe('inventario: pulsante Usa', () => {
  it('un oggetto a cariche scala una carica, non la quantità', () => {
    // Anello Muro di Fuoco
    expect(consumeItemPatch({ quantity: 1, charges_remaining: 3, charges_total: 7 })).toEqual({ charges_remaining: 2 })
    expect(consumeItemPatch({ quantity: 4, charges_remaining: 11, charges_total: null })).toEqual({ charges_remaining: 10 })
  })
  it('senza cariche scala la quantità', () => {
    expect(consumeItemPatch({ quantity: 5, charges_remaining: null, charges_total: null })).toEqual({ quantity: 4 })
  })
  it('niente da consumare', () => {
    expect(consumeItemPatch({ quantity: 2, charges_remaining: 0, charges_total: 7 })).toBeNull()
    // Totale senza residue (Anello di Teletrasporto): scarico, la quantità non si tocca
    expect(consumeItemPatch({ quantity: 1, charges_remaining: null, charges_total: 1 })).toBeNull()
    expect(consumeItemPatch({ quantity: 0, charges_remaining: null, charges_total: null })).toBeNull()
  })
  it('compare per i tipi che si consumano e per gli oggetti a cariche, in qualunque categoria', () => {
    const plain = { charges_remaining: null, charges_total: null }
    const charged = { charges_remaining: 3, charges_total: 7 }
    expect(canUseItem({ item_type: 'pozione', ...plain })).toBe(true)
    expect(canUseItem({ item_type: 'consumabile', ...plain })).toBe(true)
    expect(canUseItem({ item_type: 'oggetto', ...plain })).toBe(false)
    expect(canUseItem({ item_type: 'spada', ...plain })).toBe(false)
    expect(canUseItem({ item_type: 'anello', ...charged })).toBe(true)
    expect(canUseItem({ item_type: 'oggetto', ...charged })).toBe(true)
  })
})

describe('inventario: oggetto scarico e Ricarica', () => {
  it('scarico solo se ha cariche e nessuna residua', () => {
    // Anello di Tarooth 0/7
    expect(isDischarged({ charges_remaining: 0, charges_total: 7 })).toBe(true)
    expect(isDischarged({ charges_remaining: null, charges_total: 1 })).toBe(true)
    expect(isDischarged({ charges_remaining: 3, charges_total: 7 })).toBe(false)
    expect(isDischarged({ charges_remaining: null, charges_total: null })).toBe(false)
  })
  it('Ricarica riporta le residue al totale', () => {
    expect(rechargeItemPatch({ charges_remaining: 0, charges_total: 7 })).toEqual({ charges_remaining: 7 })
  })
  it('senza totale non c\'è niente da ricaricare in automatico', () => {
    expect(rechargeItemPatch({ charges_remaining: 0, charges_total: null })).toBeNull()
  })
})

describe('inventario: tipo dedotto dal nome', () => {
  it('riconosce i nomi dell\'inventario di Omnia', () => {
    expect(guessItemType('Spada elfica +5')).toBe('spada')
    expect(guessItemType("Arco lungo Vena D'Oro / Scacciadrider +5")).toBe('arco')
    expect(guessItemType('Cuoio Rinf. +5')).toBe('armatura')
    expect(guessItemType('Maglia di Mithril')).toBe('armatura')
    expect(guessItemType('POZIONI FRATTURA +2')).toBe('pozione')
    expect(guessItemType('Anello Muro di Fuoco')).toBe('anello')
    expect(guessItemType('Bracciale Vita (+100 HP)')).toBe('bracciale')
    expect(guessItemType('Libro sulle semi-divinità')).toBe('libro')
    expect(guessItemType('Mappa della città di Kadesh')).toBe('mappa')
    expect(guessItemType('Lettera Seenna')).toBe('lettera')
    expect(guessItemType('UNGUENTI')).toBe('consumabile')
    expect(guessItemType('Talismano Lumen')).toBe('oggetto_magico')
  })
  it('vince la prima parola che corrisponde', () => {
    expect(guessItemType('Pozione di Polvere di Corno di Unicorno')).toBe('pozione')
    expect(guessItemType('Anello dello Scudo')).toBe('anello')
  })
  it('conta solo l\'inizio delle parole, senza accenti né maiuscole', () => {
    expect(guessItemType('Ritratto di Marco')).toBeNull()
    expect(guessItemType('Equilibrio')).toBeNull()
    expect(guessItemType('SCUDO DI QUERCIA')).toBe('scudo')
  })
  it('null se il nome non dice niente', () => {
    expect(guessItemType('Collana Avverti Pericolo')).toBeNull()
    expect(guessItemType('')).toBeNull()
  })
})

describe('inventario: Equipaggiabile proposto', () => {
  it('dal tipo, quando lo dice, in qualunque categoria', () => {
    expect(suggestedEquippable('spada', 'misc')).toBe(true)
    expect(suggestedEquippable('armatura', null)).toBe(true)
    expect(suggestedEquippable('pozione', 'equipment')).toBe(false)
  })
  it('altrimenti dalla categoria fissa', () => {
    expect(suggestedEquippable('anello', 'equipment')).toBe(true)
    expect(suggestedEquippable('oggetto', 'consumable')).toBe(false)
  })
  it("senza informazioni: sceglie l'utente", () => {
    expect(suggestedEquippable('oggetto_magico', 'misc')).toBeNull()
    expect(suggestedEquippable('anello', null)).toBeNull()
    expect(suggestedEquippable(null, null)).toBeNull()
  })
  it('cariche', () => {
    expect(hasCharges({ charges_remaining: 3, charges_total: 7 })).toBe(true)
    expect(hasCharges({ charges_remaining: null, charges_total: 1 })).toBe(true)
    expect(hasCharges({ charges_remaining: null, charges_total: null })).toBe(false)
  })
})

describe('inventario: riordino alfabetico', () => {
  const items = [
    { id: 'a', name: 'Spada elfica +5', equipped: true, sort_order: 3 },
    { id: 'b', name: 'anello', equipped: false, sort_order: 7 },
    { id: 'c', name: 'Arco corto', equipped: false, sort_order: 10 },
    { id: 'd', name: 'Àscia', equipped: false, sort_order: 12 },
    { id: 'e', name: 'Maglia di Mithril', equipped: true, sort_order: 20 },
  ]
  const ids = (rows: { id: string }[]) => rows.map((r) => r.id)

  it('A-Z: in uso in cima (A-Z tra loro), poi gli altri; maiuscole e accenti non contano', () => {
    expect(ids(alphabeticalSortOrders(items, 'asc'))).toEqual(['e', 'a', 'b', 'c', 'd'])
  })

  it('Z-A: in uso sempre in cima', () => {
    expect(ids(alphabeticalSortOrders(items, 'desc'))).toEqual(['a', 'e', 'd', 'c', 'b'])
  })

  it('riusa i sort_order del gruppo, in ordine crescente', () => {
    expect(alphabeticalSortOrders(items, 'asc').map((r) => r.sort_order)).toEqual([3, 7, 10, 12, 20])
  })

  it('numeri nel nome in ordine naturale', () => {
    const potions = [
      { id: 'p10', name: 'Pozione +10', equipped: false, sort_order: 1 },
      { id: 'p2', name: 'Pozione +2', equipped: false, sort_order: 2 },
    ]
    expect(ids(alphabeticalSortOrders(potions, 'asc'))).toEqual(['p2', 'p10'])
  })

  it('capacità (senza "in uso"): solo ordine alfabetico', () => {
    const skills = [
      { id: 's1', name: 'Scassinare', sort_order: 4 },
      { id: 's2', name: 'Arco corto', sort_order: 9 },
      { id: 's3', name: 'Lancio rapido', sort_order: 15 },
    ]
    expect(alphabeticalSortOrders(skills, 'asc')).toEqual([
      { id: 's2', sort_order: 4 },
      { id: 's3', sort_order: 9 },
      { id: 's1', sort_order: 15 },
    ])
  })
})
