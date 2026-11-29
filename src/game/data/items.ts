// Inventario: tipi di oggetto predefiniti, gruppi e icone dell'IconPicker (docs/02 §1.1, docs/03 §4).
// Le categorie personalizzate stanno nel database (character_item_categories), una lista per personaggio.

/** Gruppo dei tipi predefiniti (enum `item_section` del database). */
export type ItemSection = 'equipment' | 'consumable' | 'misc'

export type ItemTypeKey =
  | 'armatura'
  | 'scudo'
  | 'spada'
  | 'arco'
  | 'anello'
  | 'bracciale'
  | 'oggetto_magico'
  | 'pozione'
  | 'consumabile'
  | 'libro'
  | 'mappa'
  | 'lettera'
  | 'oggetto'

export interface ItemTypeDef {
  key: ItemTypeKey
  label: string
  /** Nome dell'icona (chiave di `ITEM_ICONS` in components/icons.ts). */
  icon: ItemIconName
  /** Categoria predefinita: si preseleziona scegliendo il tipo, poi si può cambiare con qualsiasi altra. */
  section: ItemSection
  /** Equipaggiabile per natura (sì / no), per precompilare il campo; assente = lo dicono la categoria o l'utente. */
  equippable?: boolean
  /** Ha sempre "Usa" (si consuma), qualunque sia la categoria. */
  consumable?: boolean
  /** Radici (minuscole, senza accenti) con cui il nome fa riconoscere il tipo: contano a inizio parola. */
  keywords: readonly string[]
}

/** Nell'ordine della griglia della finestra di aggiunta. */
export const ITEM_TYPES: readonly ItemTypeDef[] = [
  { key: 'armatura', label: 'Armatura', icon: 'Shirt', section: 'equipment', equippable: true, keywords: ['armatur', 'corazz', 'cuoio', 'maglia', 'piastr'] },
  { key: 'scudo', label: 'Scudo', icon: 'Shield', section: 'equipment', equippable: true, keywords: ['scud'] },
  { key: 'spada', label: 'Spada', icon: 'Sword', section: 'equipment', equippable: true, keywords: ['spad'] },
  { key: 'arco', label: 'Arco', icon: 'BowArrow', section: 'equipment', equippable: true, keywords: ['arco', 'archi'] },
  { key: 'anello', label: 'Anello', icon: 'Torus', section: 'equipment', keywords: ['anell'] },
  { key: 'bracciale', label: 'Bracciale', icon: 'Watch', section: 'equipment', keywords: ['braccial'] },
  { key: 'oggetto_magico', label: 'Oggetto magico', icon: 'WandSparkles', section: 'equipment', keywords: ['magic', 'talisman', 'amulet'] },
  { key: 'pozione', label: 'Pozione', icon: 'FlaskRound', section: 'consumable', equippable: false, consumable: true, keywords: ['pozion', 'elisir'] },
  { key: 'consumabile', label: 'Consumabile', icon: 'Package', section: 'consumable', equippable: false, consumable: true, keywords: ['razion', 'unguent', 'grimaldell', 'intrugli'] },
  { key: 'libro', label: 'Libro', icon: 'Book', section: 'misc', keywords: ['libr', 'tomo', 'grimori'] },
  { key: 'mappa', label: 'Mappa', icon: 'Map', section: 'misc', keywords: ['mapp', 'cartin'] },
  { key: 'lettera', label: 'Lettera', icon: 'Feather', section: 'misc', keywords: ['letter', 'missiv'] },
  { key: 'oggetto', label: 'Oggetto', icon: 'Box', section: 'misc', keywords: [] },
]

export const ITEM_TYPE_BY_KEY = Object.fromEntries(ITEM_TYPES.map((t) => [t.key, t])) as Record<ItemTypeKey, ItemTypeDef>

export function isItemTypeKey(value: string | null | undefined): value is ItemTypeKey {
  return !!value && value in ITEM_TYPE_BY_KEY
}

/**
 * Categorie fisse, nell'ordine della vista (le personalizzate vengono dopo).
 * `equippable`: cosa si suppone degli oggetti che ci stanno, per precompilare Equipaggiabile.
 */
export const ITEM_SECTIONS: readonly { key: ItemSection; label: string; icon: ItemIconName; equippable?: boolean }[] = [
  { key: 'equipment', label: 'Equipaggiamento', icon: 'Swords', equippable: true },
  { key: 'consumable', label: 'Consumabili', icon: 'Pill', equippable: false },
  { key: 'misc', label: 'Varie', icon: 'Box' },
]

export const ITEM_SECTION_BY_KEY = Object.fromEntries(ITEM_SECTIONS.map((s) => [s.key, s])) as Record<
  ItemSection,
  (typeof ITEM_SECTIONS)[number]
>


/**
 * Icone dell'IconPicker delle categorie personalizzate, divise per gruppo, con il nome italiano usato
 * dalla ricerca e dal suggerimento (nomi lucide). Comprende anche le icone dei tipi e dei gruppi fissi.
 */
export const ITEM_ICON_GROUPS = [
  {
    label: 'Armi e attrezzi',
    icons: [
      ['Sword', 'Spada'], ['Swords', 'Spade incrociate'], ['Axe', 'Ascia'], ['Hammer', 'Martello'], ['Gavel', 'Martelletto'],
      ['BowArrow', 'Arco'], ['Target', 'Bersaglio'], ['Crosshair', 'Mirino'], ['HandFist', 'Pugno'], ['Shield', 'Scudo'],
      ['ShieldHalf', 'Scudo araldico'], ['ShieldPlus', 'Scudo benedetto'], ['ShieldCheck', 'Protezione'], ['ShieldUser', 'Guardia'],
      ['Shirt', 'Armatura'], ['Pickaxe', 'Piccone'], ['Shovel', 'Pala'], ['Anvil', 'Incudine'],
    ],
  },
  {
    label: 'Gioielli',
    icons: [['Torus', 'Anello'], ['Gem', 'Gemma'], ['Crown', 'Corona'], ['Watch', 'Bracciale'], ['Link', 'Catena']],
  },
  {
    label: 'Pozioni e rimedi',
    icons: [
      ['FlaskRound', 'Pozione'], ['FlaskConical', 'Ampolla'], ['TestTubeDiagonal', 'Fiala'], ['Amphora', 'Anfora'], ['Wine', 'Calice'],
      ['Pill', 'Pillola'],
    ],
  },
  {
    label: 'Cibo e bevande',
    icons: [
      ['Drumstick', 'Cosciotto'], ['Ham', 'Prosciutto'], ['Beef', 'Carne'], ['Egg', 'Uovo'], ['Apple', 'Mela'], ['Cherry', 'Ciliegie'],
      ['Grape', 'Uva'], ['Carrot', 'Carota'], ['Wheat', 'Grano'], ['Bean', 'Fagiolo'], ['Nut', 'Noce'], ['CookingPot', 'Pentola'],
      ['Beer', 'Boccale'], ['GlassWater', 'Bicchiere'],
    ],
  },
  {
    label: 'Magia e mistero',
    icons: [
      ['WandSparkles', 'Bacchetta magica'], ['Wand', 'Bacchetta'], ['Sparkles', 'Scintille'], ['Sparkle', 'Scintilla'], ['Eye', 'Occhio'],
      ['Brain', 'Mente'], ['Heart', 'Cuore'], ['Skull', 'Teschio'], ['Ghost', 'Fantasma'], ['Tombstone', 'Lapide'],
      ['VenetianMask', 'Maschera'], ['Dices', 'Dadi'], ['Puzzle', 'Rompicapo'],
    ],
  },
  {
    label: 'Elementi e cielo',
    icons: [
      ['Flame', 'Fuoco'], ['FlameKindling', 'Falò'], ['Droplets', 'Acqua'], ['Snowflake', 'Ghiaccio'], ['Wind', 'Vento'],
      ['Tornado', 'Tornado'], ['Zap', 'Fulmine'], ['Sun', 'Sole'], ['Moon', 'Luna'], ['Star', 'Stella'],
    ],
  },
  {
    label: 'Scritti',
    icons: [
      ['Book', 'Libro'], ['BookOpen', 'Libro aperto'], ['BookText', 'Tomo'], ['BookMarked', 'Libro con segnalibro'],
      ['BookKey', 'Libro chiuso a chiave'], ['Scroll', 'Pergamena'], ['ScrollText', 'Pergamena scritta'], ['Mail', 'Lettera'],
      ['MailOpen', 'Lettera aperta'], ['Feather', 'Piuma'], ['PenTool', 'Pennino'], ['Signature', 'Firma'], ['Stamp', 'Sigillo'],
    ],
  },
  {
    label: 'Viaggio',
    icons: [
      ['Map', 'Mappa'], ['Compass', 'Bussola'], ['MapPinned', 'Segnaposto'], ['Tent', 'Tenda'], ['Anchor', 'Ancora'],
      ['Hourglass', 'Clessidra'], ['Clock', 'Orologio'], ['Glasses', 'Occhiali'],
    ],
  },
  {
    label: 'Contenitori e tesori',
    icons: [
      ['Box', 'Scatola'], ['Package', 'Pacco'], ['Package2', 'Cassa'], ['Backpack', 'Zaino'], ['Key', 'Chiave'],
      ['KeyRound', 'Chiave antica'], ['Lock', 'Lucchetto'], ['Coins', 'Monete'], ['HandCoins', 'Pagamento'], ['Gift', 'Dono'],
      ['Trophy', 'Coppa'], ['Medal', 'Medaglia'],
    ],
  },
  {
    label: 'Natura e creature',
    icons: [
      ['Leaf', 'Foglia'], ['Clover', 'Trifoglio'], ['Flower', 'Fiore'], ['Trees', 'Bosco'], ['Mountain', 'Montagna'], ['Bone', 'Osso'],
      ['ChessKnight', 'Cavallo'], ['Cat', 'Gatto'], ['Rabbit', 'Coniglio'], ['Rat', 'Ratto'], ['Bird', 'Uccello'], ['Fish', 'Pesce'],
      ['Bug', 'Insetto'],
    ],
  },
  {
    label: 'Altro',
    icons: [['Music', 'Musica'], ['Bell', 'Campana']],
  },
] as const

export type ItemIconName = (typeof ITEM_ICON_GROUPS)[number]['icons'][number][0]

/** Nome italiano di ogni icona (ricerca e suggerimento dell'IconPicker). */
export const ITEM_ICON_LABELS = Object.fromEntries(
  ITEM_ICON_GROUPS.flatMap((g) => g.icons.map(([name, label]) => [name, label])),
) as Record<ItemIconName, string>

/** Icona di una nuova categoria, finché l'utente non ne sceglie un'altra. */
export const DEFAULT_CATEGORY_ICON: ItemIconName = 'Gem'
