import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { useSearchParams } from 'react-router'
import { ITEM_SECTIONS, type ItemSection } from '../../../../game/data/items'
import { sortLikeSheets, type SheetCell } from '../../../../game/rules'
import { ActionMenu } from '../../../../components/ActionMenu'
import { Collapse } from '../../../../components/Collapse'
import { Dialog } from '../../../../components/Dialog'
import { XeriothLoader } from '../../../../components/XeriothLoader'
import { useDeferredMount } from '../../../../lib/useDeferredMount'
import { CHARGES_CONTROL_WIDTH, QUANTITY_CONTROL_WIDTH, QuantityControl } from '../../../../components/QuantityControl'
import {
  AddIcon,
  AtHandIcon,
  ChargesIcon,
  CloseIcon,
  CollapseIcon,
  DeleteIcon,
  DiceIcon,
  EditIcon,
  ExpandIcon,
  ITEM_ICONS,
  itemIcon,
  RechargeIcon,
  SearchIcon,
  type LucideIcon,
} from '../../../../components/icons'
import { useSettings } from '../../../settings/store'
import {
  useSetItemSort,
  type CharacterSheet,
  type ItemCategoryRow,
  type ItemRow,
  type ItemSortPatch,
  type ItemSortRow,
} from '../../api'
import { AskMasterButton, ThreadPanel } from '../../../threads/AskMasterButton'
import { useCanRoll, useRoll } from '../sheetContext'
import { itemKind, itemRoll } from '../sheetHelpers'
import { ThreadDot } from '../ThreadDot'
import { EditMark } from '../EditMark'
import { CategoryDialog } from './CategoryDialog'
import { ItemDialog, type ItemCategoryChoice } from './ItemDialog'
import { useItemActions } from './useItemActions'
import { SWIPE_THRESHOLD } from '../useRowGestures'
import { useSheetRow } from '../useSheetRow'
import { RowDice, RowMore, RowSlot } from '../RowActions'
import { SortMenuButton } from '../SortMenuButton'
import styles from './InventoryTab.module.less'

/** Un gruppo della vista: uno dei tre fissi o una categoria personalizzata. */
interface Group {
  key: string
  label: string
  icon: LucideIcon
  /** Uno dei due: gruppo fisso o categoria personalizzata. */
  section?: ItemSection
  category?: ItemCategoryRow
  /** Ordinamento salvato del gruppo. */
  sort: ItemSortPatch
  items: ItemRow[]
}

type ItemSortBy = ItemSortRow['item_sort_by']

/** "all", "equipped" oppure la chiave di un gruppo. */
type Filter = string

type DialogState =
  | { kind: 'item'; item?: ItemRow; category?: ItemCategoryChoice }
  | { kind: 'category'; category: ItemCategoryRow }
  | null

/** Dove si ferma la cima di un gruppo scorrendo (px dalla cima della lista); come @list-pad-top nel LESS. */
const STICKY_TOP = 18
/** Quanto copre la cima del gruppo, bordo e sfumatura compresi; come @group-top-height + @group-top-fade (tokens.less). */
const TOP_HEIGHT = 24

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function InventoryTab({ sheet }: { sheet: CharacterSheet }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  // Telefono: ricerca e filtri si aprono col pulsante Cerca; da chiusi restano a vista quelli attivi
  const [toolsOpen, setToolsOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  function openTools() {
    setToolsOpen(true)
    requestAnimationFrame(() => searchRef.current?.focus())
  }
  const [dialog, setDialog] = useState<DialogState>(null)
  // Prima ricerca, filtri ed etichette laterali, poi la lista: intanto il loader
  const ready = useDeferredMount()
  const categories = sheet.character_item_categories
  // Colonne di quantità e cariche larghe quanto lo stile scelto, uguali per tutte le righe
  const quantityStyle = useSettings().settings.quantityControl
  const qtyWidth = {
    '--qty-w': QUANTITY_CONTROL_WIDTH[quantityStyle],
    '--charges-w': CHARGES_CONTROL_WIDTH[quantityStyle],
  } as CSSProperties

  // Tutti i gruppi, nell'ordine della vista: i tre fissi, poi le categorie personalizzate
  const allGroups = useMemo((): Group[] => {
    const query = search.trim().toLowerCase()
    const matches = (i: ItemRow) =>
      !query ||
      i.name.toLowerCase().includes(query) ||
      i.description.toLowerCase().includes(query) ||
      i.notes.toLowerCase().includes(query) ||
      (i.value ?? '').toLowerCase().includes(query)
    // Nell'ordinamento scelto per il gruppo (gli oggetti arrivano nell'ordine personalizzato)
    const sorted = (rows: ItemRow[], sort: ItemSortPatch) => sortItems(rows.filter(matches), sort)
    return [
      ...ITEM_SECTIONS.map((s) => {
        const sort = groupSort(sheet, { section: s.key })
        return {
          key: s.key,
          section: s.key,
          label: s.label,
          icon: ITEM_ICONS[s.icon],
          sort,
          items: sorted(sheet.character_items.filter((i) => !i.category_id && i.section === s.key), sort),
        }
      }),
      ...categories.map((c) => {
        const sort = groupSort(sheet, { category: c })
        return {
          key: `category:${c.id}`,
          label: c.name,
          icon: itemIcon(c.icon),
          category: c,
          sort,
          items: sorted(sheet.character_items.filter((i) => i.category_id === c.id), sort),
        }
      }),
    ]
  }, [sheet, categories, search])

  // Filtro di un gruppo che non esiste più (categoria eliminata): torna a "Tutto"
  const activeFilter =
    filter === 'all' || filter === 'equipped' || allGroups.some((g) => g.key === filter) ? filter : 'all'

  const searching = search.trim() !== ''
  const groups = useMemo(() => {
    const visible =
      activeFilter === 'all'
        ? allGroups
        : activeFilter === 'equipped'
          ? allGroups
              .map((g) => ({ ...g, items: g.items.filter((i) => i.equipped) }))
              .filter((g) => g.items.length > 0)
          : allGroups.filter((g) => g.key === activeFilter)
    // Con la ricerca, i gruppi senza risultati spariscono (e con loro le etichette laterali)
    return searching ? visible.filter((g) => g.items.length > 0) : visible
  }, [allGroups, activeFilter, searching])

  // --- Etichette laterali -------------------------------------------------
  const listRef = useRef<HTMLDivElement>(null)
  const groupRefs = useRef(new Map<string, HTMLElement>())
  const [activeGroup, setActiveGroup] = useState<string | null>(null)

  // Acceso il gruppo con la percentuale più alta della sua altezza in vista; a pari merito l'ultimo
  const updateActive = useCallback(() => {
    const list = listRef.current
    if (!list || !ready) return
    const view = list.getBoundingClientRect()
    let best = 0
    let active: string | null = null
    for (const g of groups) {
      const box = groupRefs.current.get(g.key)?.getBoundingClientRect()
      if (!box || box.height === 0) continue
      const ratio = Math.max(0, Math.min(box.bottom, view.bottom) - Math.max(box.top, view.top)) / box.height
      if (ratio > 0 && ratio >= best - 0.001) {
        best = Math.max(best, ratio)
        active = g.key
      }
    }
    setActiveGroup(active)
  }, [groups, ready])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateActive)
    }
    schedule()
    list.addEventListener('scroll', schedule, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(list)
    return () => {
      cancelAnimationFrame(frame)
      list.removeEventListener('scroll', schedule)
      observer.disconnect()
    }
  }, [updateActive])

  function goTo(key: string) {
    const list = listRef.current
    const el = groupRefs.current.get(key)
    if (!list || !el) return
    // Il bordo del gruppo dove si ferma il nastro: il nastro resta al suo posto, niente fascia
    list.scrollTo({ top: el.offsetTop - STICKY_TOP, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  // --- "Vai all'oggetto" (da Equipaggiato): ?oggetto=<id> -------------------
  // Ricerca e filtro restano se lo lasciano vedere, altrimenti si azzerano entrambi;
  // poi la lista scorre finché l'oggetto è in cima e l'oggetto lampeggia.
  const [params, setParams] = useSearchParams()
  const targetId = params.get('oggetto')
  const [flashId, setFlashId] = useState<string | null>(null)

  useEffect(() => {
    // Aspetta la lista (prima apertura)
    if (!targetId || !ready) return
    const list = listRef.current
    const row = list?.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(targetId)}"]`)
    const exists = sheet.character_items.some((i) => i.id === targetId)
    if (!row && exists && (search !== '' || filter !== 'all')) {
      setSearch('')
      setFilter('all')
      return
    }
    if (list && row) {
      const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
      if (list.scrollHeight > list.clientHeight) {
        // Sotto la cima fissa del gruppo (nastro e bordo), che copre la parte alta della lista
        const clearance = STICKY_TOP + TOP_HEIGHT + 4
        const top = list.scrollTop + row.getBoundingClientRect().top - list.getBoundingClientRect().top - clearance
        list.scrollTo({ top, behavior })
      } else {
        row.scrollIntoView({ block: 'start', behavior })
      }
      setFlashId(targetId)
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('oggetto')
        return next
      },
      { replace: true },
    )
  }, [targetId, ready, groups, search, filter, sheet.character_items, setParams])

  const chips: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Tutto' },
    { key: 'equipped', label: 'In uso' },
    ...allGroups.map((g) => ({ key: g.key, label: g.label })),
  ]

  return (
    <section className={styles.tab}>
      {!toolsOpen && (
        <div className={styles.toolsClosed}>
          <button type="button" className={`btn ${styles.toolsToggle}`} onClick={openTools}>
            <SearchIcon aria-hidden /> Cerca
          </button>
          {/* Attivi anche da chiusi: ✕ toglie quello */}
          {searching && (
            <button
              type="button"
              className={styles.activeTool}
              aria-label={`Togli la ricerca "${search.trim()}"`}
              onClick={() => setSearch('')}
            >
              <span>“{search.trim()}”</span>
              <CloseIcon aria-hidden />
            </button>
          )}
          {activeFilter !== 'all' && (
            <button
              type="button"
              className={styles.activeTool}
              aria-label={`Togli il filtro ${chips.find((c) => c.key === activeFilter)?.label ?? ''}`}
              onClick={() => setFilter('all')}
            >
              <span>{chips.find((c) => c.key === activeFilter)?.label}</span>
              <CloseIcon aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className={`${styles.toolbar} ${toolsOpen ? styles.toolsOpen : ''}`}>
        <div className={styles.searchRow}>
          <input
            ref={searchRef}
            className={`input ${styles.search}`}
            type="search"
            placeholder="Cerca…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cerca nell'inventario"
          />
          <button
            type="button"
            className={`btn btn--icon ${styles.toolsClose}`}
            aria-label="Chiudi ricerca e filtri"
            title="Chiudi"
            onClick={() => setToolsOpen(false)}
          >
            <CloseIcon aria-hidden />
          </button>
        </div>
        <div className={styles.chips} role="group" aria-label="Filtro">
          {chips.map((f) => (
            <button
              key={f.key}
              type="button"
              className={activeFilter === f.key ? styles.chipActive : styles.chip}
              aria-pressed={activeFilter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.list} ref={listRef} style={qtyWidth}>
          {!ready && <XeriothLoader />}
          {ready && groups.map((group) => (
            <section
              key={group.key}
              className={styles.group}
              ref={(el) => {
                if (el) groupRefs.current.set(group.key, el)
                else groupRefs.current.delete(group.key)
              }}
              aria-label={group.label}
            >
              {/* Cima del riquadro (bordo, angoli, borchie) col nastro: scorrendo resta in alto finché c'è il gruppo */}
              <div className={styles.groupTop}>
              <header className={styles.groupHeader}>
                <h3>
                  <group.icon aria-hidden className={styles.groupIcon} />
                  {group.label} <span className={styles.count}>{group.items.length}</span>
                  {group.category && (
                    <EditMark characterId={sheet.id} filters={[{ type: 'item_category', id: group.category.id }]} />
                  )}
                </h3>
                <span className={styles.groupActions}>
                  {group.category && (
                    <button
                      type="button"
                      className={`btn ${styles.outlined}`}
                      onClick={() => setDialog({ kind: 'category', category: group.category! })}
                    >
                      <EditIcon aria-hidden /> Modifica
                    </button>
                  )}
                  {/* Su telefono solo il "+" */}
                  <button
                    type="button"
                    className={`btn btn--primary ${styles.add}`}
                    aria-label={`Aggiungi a ${group.label}`}
                    title="Aggiungi"
                    onClick={() =>
                      setDialog({
                        kind: 'item',
                        // Aggiungi dal gruppo: la categoria è già quella del gruppo
                        category: group.category ? { categoryId: group.category.id } : { section: group.section ?? 'misc' },
                      })
                    }
                  >
                    <AddIcon aria-hidden /> <span>Aggiungi</span>
                  </button>
                  <SortButton sheet={sheet} group={group} />
                </span>
              </header>
              </div>
              <ul className={styles.items}>
                {group.items.map((item) => (
                  <ItemRowView
                    key={item.id}
                    sheet={sheet}
                    item={item}
                    onEdit={() => setDialog({ kind: 'item', item })}
                    flash={flashId === item.id}
                    onFlashEnd={() => setFlashId(null)}
                  />
                ))}
              </ul>
              {group.items.length === 0 && <p className={`muted ${styles.empty}`}>—</p>}
            </section>
          ))}
          {ready && groups.length === 0 && <p className={`muted ${styles.empty}`}>Nessun oggetto</p>}
        </div>

        <nav className={styles.rail} aria-label="Gruppi dell'inventario">
          {groups.map((g) => (
            <button
              key={g.key}
              type="button"
              className={g.key === activeGroup ? styles.railActive : styles.railButton}
              aria-label={`${g.label}: ${g.items.length}`}
              aria-current={g.key === activeGroup ? 'location' : undefined}
              title={g.label}
              onClick={() => goTo(g.key)}
            >
              <g.icon aria-hidden />
              <span className={styles.railCount}>{g.items.length}</span>
            </button>
          ))}
        </nav>
      </div>

      <ItemDialog
        sheet={sheet}
        open={dialog?.kind === 'item'}
        item={dialog?.kind === 'item' ? dialog.item : undefined}
        category={dialog?.kind === 'item' ? dialog.category : undefined}
        onClose={() => setDialog(null)}
      />
      <CategoryDialog
        sheet={sheet}
        open={dialog?.kind === 'category'}
        category={dialog?.kind === 'category' ? dialog.category : undefined}
        onClose={() => setDialog(null)}
      />
    </section>
  )
}

const SORT_LABELS: Record<ItemSortBy, string> = {
  custom: 'Personalizzato',
  name: 'Alfabetico',
  type: 'Tipo',
  quantity: 'Quantità',
  charges: 'Cariche',
}

/** Senza una scelta salvata: Personalizzato, equipaggiati insieme agli altri. */
const DEFAULT_SORT: ItemSortPatch = { item_sort_by: 'custom', item_sort_direction: 'asc', equipped_first: false }

/** Ordinamento salvato del gruppo: sulla riga della categoria o in character_item_sorts per una sezione. */
function groupSort(sheet: CharacterSheet, group: { section?: ItemSection; category?: ItemCategoryRow }): ItemSortPatch {
  const row = group.category ?? sheet.character_item_sorts.find((s) => s.section === group.section) ?? DEFAULT_SORT
  return { item_sort_by: row.item_sort_by, item_sort_direction: row.item_sort_direction, equipped_first: row.equipped_first }
}

/** Il valore mostrato nella riga per quel criterio. */
function sortCell(item: ItemRow, by: ItemSortBy): SheetCell {
  if (by === 'name') return item.name
  if (by === 'type') return itemKind(item).label
  if (by === 'quantity') return item.quantity
  if (by === 'charges') return item.charges_remaining
  return null
}

/**
 * Oggetti del gruppo nell'ordinamento scelto, come Google Fogli; a parità l'ordine personalizzato.
 * Con "Equipaggiati in cima" prima gli equipaggiati e poi gli altri, ognuno nello stesso ordinamento.
 */
function sortItems(items: ItemRow[], sort: ItemSortPatch): ItemRow[] {
  const { item_sort_by: by, item_sort_direction: direction } = sort
  const ordered = by === 'custom' ? items : sortLikeSheets(items, (i) => sortCell(i, by), direction)
  return sort.equipped_first ? [...ordered.filter((i) => i.equipped), ...ordered.filter((i) => !i.equipped)] : ordered
}

/** Tastino dell'ordinamento del gruppo, salvato col personaggio. */
function SortButton({ sheet, group }: { sheet: CharacterSheet; group: Group }) {
  const setSort = useSetItemSort(sheet.id)
  const { sort } = group
  const target = group.category ? { categoryId: group.category.id } : { section: group.section ?? 'misc' }
  const save = (patch: Partial<ItemSortPatch>) => setSort.mutate({ group: target, patch: { ...sort, ...patch } })
  return (
    <SortMenuButton
      compact
      className={styles.sort}
      labels={SORT_LABELS}
      sort={{ by: sort.item_sort_by, direction: sort.item_sort_direction }}
      onChange={(next) => save({ item_sort_by: next.by, item_sort_direction: next.direction })}
      menuLabel={`Ordina ${group.label}`}
      extras={[
        {
          key: 'equipped-first',
          label: 'Equipaggiati in cima',
          toggled: sort.equipped_first,
          onSelect: () => save({ equipped_first: !sort.equipped_first }),
        },
      ]}
    />
  )
}

interface ItemRowProps {
  sheet: CharacterSheet
  item: ItemRow
  onEdit: () => void
  /** Raggiunto da "Vai all'oggetto": lampeggia, poi chiama onFlashEnd. */
  flash: boolean
  onFlashEnd: () => void
}

function ItemRowView({ sheet, item, onEdit, flash, onFlashEnd }: ItemRowProps) {
  const actions = useItemActions(sheet, item)
  const { charged, discharged, canEquip, primary, update } = actions
  const [asking, setAsking] = useState(false)
  const kind = itemKind(item)
  const KindIcon = itemIcon(kind.icon)
  // Sbarrato con quantità 0, cariche o no; uno scarico con quantità resta, con le cariche in rosso
  const depleted = item.quantity === 0
  const quantityStyle = useSettings().settings.quantityControl
  const editCharges = useRef<(() => void) | null>(null)

  const writeCharges = () => editCharges.current?.()
  const menuItems = actions.menuItems({ onEdit, onAsk: () => setAsking(true), writeCharges })

  // Tiro legato all'oggetto (capacità o caratteristica): il dado nella riga; sulla scheda di un altro non si tira
  const rollable = itemRoll(sheet, item)
  const roll = useRoll()
  const canRoll = useCanRoll()

  function openRoll() {
    if (rollable && canRoll) roll({ target: rollable.target })
  }

  // Telefono: verso sinistra l'azione principale, verso destra Modifica
  const row = useSheetRow({
    onRoll: openRoll,
    onSwipeLeft: primary && !primary.disabled ? primary.run : undefined,
    onSwipeRight: onEdit,
  })
  const { gestures, expanded } = row

  const swipeLabel = gestures.offset < 0 ? primary?.label : 'Modifica'

  return (
    // qty-row: lo stile B della quantità mostra −/+ al passaggio su tutta la riga
    <li
      data-item-id={item.id}
      className={`qty-row ${styles.item} ${depleted ? styles.depleted : ''} ${item.equipped ? styles.equippedItem : ''} ${flash ? styles.flash : ''}`}
      onAnimationEnd={(e) => {
        if (flash && e.target === e.currentTarget) onFlashEnd()
      }}
    >
      <div className={`${styles.swipe} ${gestures.offset !== 0 ? styles.swiping : ''}`}>
        {/* Sotto la riga, mentre la si scorre: l'azione che parte al rilascio */}
        {gestures.offset !== 0 && (
          <div
            className={`${styles.swipeBack} ${gestures.offset < 0 ? styles.swipeBackPrimary : styles.swipeBackEdit} ${
              Math.abs(gestures.offset) >= SWIPE_THRESHOLD ? styles.swipeArmed : ''
            }`}
            aria-hidden
          >
            {swipeLabel}
          </div>
        )}
        <div
          className={styles.row}
          style={{
            transform: gestures.offset ? `translateX(${gestures.offset}px)` : undefined,
            transition: gestures.dragging ? 'none' : undefined,
          }}
          {...row.rowProps}
        >
          <div className={styles.cells} aria-label={item.name} {...row.cellsProps}>
            <span className={styles.nameCell}>
              {/* Icona del tipo: cerchiata se equipaggiato (clic = equipaggia / disequipaggia).
                  Sull'angolo la stellina "a portata di mano": piena se lo è, vuota al passaggio; clic = metti / togli */}
              <span className={styles.iconSlot}>
                {canEquip ? (
                  <button
                    type="button"
                    className={item.equipped ? styles.iconEquipped : styles.iconEquippable}
                    aria-pressed={item.equipped}
                    aria-label={`${item.equipped ? 'Disequipaggia' : 'Equipaggia'} ${item.name}`}
                    title={item.equipped ? 'Disequipaggia' : 'Equipaggia'}
                    onClick={actions.toggleEquip}
                  >
                    <KindIcon aria-hidden />
                  </button>
                ) : (
                  <span className={styles.icon}>
                    <KindIcon aria-hidden />
                  </span>
                )}
                <button
                  type="button"
                  className={item.at_hand ? styles.atHandOn : styles.atHandOff}
                  aria-pressed={item.at_hand}
                  aria-label={`${item.at_hand ? 'Togli da portata di mano' : 'Metti a portata di mano'} ${item.name}`}
                  title={item.at_hand ? 'Togli da portata di mano' : 'Metti a portata di mano'}
                  onClick={actions.toggleAtHand}
                >
                  <AtHandIcon aria-hidden />
                </button>
              </span>
              {/* Nome e tipo: affiancati, su telefono il tipo va a capo */}
              <span className={styles.title}>
                <span className={styles.name}>
                  {item.name}
                  <ThreadDot characterId={sheet.id} targetType="item" targetId={item.id} />
                  <EditMark characterId={sheet.id} filters={[{ type: 'item', id: item.id }]} />
                </span>
                <span className={styles.kind}>{kind.label}</span>
              </span>
            </span>

            <span className={styles.qty}>
              <QuantityControl
                variant={quantityStyle}
                label={item.name}
                value={item.quantity}
                onChange={(quantity) => update.mutate({ id: item.id, patch: { quantity } })}
              />
            </span>

            {/* Cariche: +/- come la quantità; da scarico il − è il cestino (non se equipaggiato) e il + è Ricarica */}
            <span className={styles.charges} title="Cariche">
              {charged && (
                <QuantityControl
                  variant={quantityStyle}
                  noun="cariche"
                  marker={<ChargesIcon aria-hidden />}
                  tone="mana"
                  label={item.name}
                  value={item.charges_remaining}
                  max={item.charges_total}
                  onChange={(v) => update.mutate({ id: item.id, patch: { charges_remaining: v } })}
                  // Senza totale solo le residue
                  total={
                    item.charges_total === null
                      ? undefined
                      : {
                          value: item.charges_total,
                          onChange: (v) => update.mutate({ id: item.id, patch: { charges_total: v } }),
                        }
                  }
                  editRef={editCharges}
                  danger={discharged}
                  minusAction={
                    discharged && !item.equipped
                      ? {
                          label: 'Elimina',
                          icon: <DeleteIcon aria-hidden />,
                          onClick: actions.confirmDelete,
                          tone: 'danger',
                        }
                      : undefined
                  }
                  plusAction={
                    discharged
                      ? {
                          label: 'Ricarica',
                          icon: <RechargeIcon aria-hidden />,
                          onClick: () => actions.recharge(writeCharges),
                          tone: 'accent',
                        }
                      : undefined
                  }
                />
              )}
            </span>

            {/* Dado del tiro, azione principale a icona (Usa, altrimenti Equipaggia / Disequipaggia) e menu "⋯".
                Posti fissi, anche vuoti: le icone restano in colonna da una riga all'altra */}
            <span className={styles.actions}>
              {rollable && canRoll ? (
                <RowDice label={`Tira ${rollable.target.label}`} title={`Tira ${rollable.source.name}`} onClick={openRoll} />
              ) : (
                <RowSlot />
              )}
              {primary ? (
                <button
                  type="button"
                  className={
                    primary.kind === 'use'
                      ? primary.charges
                        ? styles.useCharges
                        : styles.use
                      : primary.kind === 'unequip'
                        ? styles.equipOn
                        : styles.equipOff
                  }
                  aria-label={`${primary.label} ${item.name}`}
                  title={primary.label}
                  disabled={primary.disabled}
                  onClick={primary.run}
                >
                  <primary.icon aria-hidden />
                </button>
              ) : (
                <RowSlot />
              )}
              <RowMore name={item.name} open={row.menu !== null} onOpen={row.openMenu} />
            </span>
          </div>

          <button
            type="button"
            className={styles.expand}
            onClick={row.toggle}
            aria-expanded={expanded}
            aria-label={expanded ? 'Chiudi descrizione' : 'Descrizione'}
          >
            {expanded ? <CollapseIcon aria-hidden /> : <ExpandIcon aria-hidden />}
          </button>
        </div>
      </div>

      {/* Creati solo quando servono: una riga per oggetto, niente menu nascosti nella pagina */}
      {row.menu && (
        <ActionMenu items={menuItems} label={`Azioni ${item.name}`} anchor={row.menu} onClose={row.closeMenu} />
      )}
      {asking && (
        <Dialog open onClose={() => setAsking(false)} title="Domanda al Master" width={640}>
          <ThreadPanel
            characterId={sheet.id}
            ownerId={sheet.owner_id}
            targetType="item"
            targetId={item.id}
            defaultTitle={`Oggetto: ${item.name}`}
          />
        </Dialog>
      )}

      <Collapse open={expanded}>
        <div className={styles.detail}>
          {item.value && (
            <p className={styles.detailValue}>
              <small>Valore</small> {item.value}
            </p>
          )}
          {item.description ? <p>{item.description}</p> : <p className="muted">—</p>}
          {item.notes && (
            <div className={styles.detailNotes}>
              <small>Note</small>
              <p>{item.notes}</p>
            </div>
          )}
          {/* Tiro legato: discreto, in fondo, sopra i pulsanti */}
          {rollable && (
            <p className={styles.detailRoll}>
              <DiceIcon aria-hidden />
              <small>{rollable.source.label}</small> {rollable.source.name}
            </p>
          )}
          {/* Come in Capacità e Poteri: domanda al Master, Modifica (oro) ed Elimina (rosso), solo icone */}
          <div className={styles.detailFooter}>
            <span className={styles.detailActions}>
              <AskMasterButton
                characterId={sheet.id}
                ownerId={sheet.owner_id}
                targetType="item"
                targetId={item.id}
                defaultTitle={`Oggetto: ${item.name}`}
              />
              <button
                type="button"
                className={`btn btn--ghost btn--square ${styles.edit}`}
                onClick={onEdit}
                aria-label={`Modifica ${item.name}`}
                title="Modifica"
              >
                <EditIcon aria-hidden />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--square btn--danger"
                onClick={actions.confirmDelete}
                aria-label={`Elimina ${item.name}`}
                title="Elimina"
              >
                <DeleteIcon aria-hidden />
              </button>
            </span>
          </div>
        </div>
      </Collapse>
    </li>
  )
}
