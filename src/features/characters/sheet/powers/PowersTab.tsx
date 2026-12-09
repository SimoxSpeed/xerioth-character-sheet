import { useMemo, useState, type ReactNode } from 'react'
import {
  castCost,
  powerSuccessDieNeeded,
  quickCastPercent,
  rollBonus,
  scaleLeadingNumber,
  skillNextCost,
  sortLikeSheets,
  usesManaRules,
  type PowerSection,
  type SheetCell,
} from '../../../../game/rules'
import { ActionMenu, type ActionMenuItem } from '../../../../components/ActionMenu'
import { Collapse } from '../../../../components/Collapse'
import { Dialog } from '../../../../components/Dialog'
import { NumberField } from '../../../../components/NumberField'
import { XeriothLoader } from '../../../../components/XeriothLoader'
import { useDeferredMount } from '../../../../lib/useDeferredMount'
import {
  AddIcon,
  AskIcon,
  CollapseIcon,
  DeleteIcon,
  EditIcon,
  ExpandIcon,
  MaxIcon,
  QuickCastIcon,
} from '../../../../components/icons'
import { useIsMaster } from '../../../campaigns/api'
import {
  attributeValues,
  skillLevel,
  useDeletePower,
  useSetPowerSort,
  useUpdatePower,
  type CharacterSheet,
  type PowerRow,
  type PowerSortBy,
} from '../../api'
import { AskMasterButton, ThreadPanel } from '../../../threads/AskMasterButton'
import { useCanRoll, useRoll } from '../sheetContext'
import { NoRoll, ProgressLine } from '../SheetBits'
import { RowDice, RowMore, RowSlot } from '../RowActions'
import { useSheetRow } from '../useSheetRow'
import { SortMenuButton, type SortChoice } from '../SortMenuButton'
import { ThreadDot } from '../ThreadDot'
import { EditMark } from '../EditMark'
import { useConfirm } from '../../../../components/confirm'
import { PowerDialog } from './PowerDialog'
import styles from './PowersTab.module.less'

type DialogState = { mode: 'add' } | { mode: 'edit'; power: PowerRow } | null

const SORT_LABELS: Record<PowerSortBy, string> = {
  custom: 'Personalizzato',
  name: 'Alfabetico',
  level: 'Livello',
  cost: 'Costo',
  cast_time: 'Lancio',
}

/**
 * Costo e tempo di lancio come si vedono nella riga ("" se vuoti).
 * Chi usa Mana, Punti Mente o Anima vede direttamente il costo della tabella A108 (livello × acquisizione);
 * tutti gli altri (es. Sacerdoti, Punti Spirito) quello scritto, così com'è ("ND" compreso).
 * Lancio Rapido attivo: tempo ridotto e costo aumentato della stessa percentuale.
 */
function castValues(power: PowerRow, section: PowerSection, quickPct: number) {
  const tableCost = usesManaRules(section.resource) ? castCost(power.level, power.acquisition_level) : null
  const baseCost = tableCost !== null ? String(tableCost) : power.cost.trim()
  const quickTime = quickPct > 0 ? scaleLeadingNumber(power.cast_time, -quickPct) : null
  const quickCost = quickPct > 0 ? scaleLeadingNumber(baseCost, quickPct) : null
  return { baseCost, quickCost, quickTime, cost: quickCost ?? baseCost, time: quickTime ?? power.cast_time }
}

/** Ordina come Google Fogli i valori mostrati; Personalizzato = l'ordine salvato (sort_order). */
function sortPowers(powers: PowerRow[], sort: SortChoice<PowerSortBy>, section: PowerSection, quickPct: number): PowerRow[] {
  const cell: Record<Exclude<PowerSortBy, 'custom'>, (p: PowerRow) => SheetCell> = {
    name: (p) => p.name,
    // NA come la scheda: un testo, dopo i livelli
    level: (p) => p.level ?? 'NA',
    cost: (p) => castValues(p, section, quickPct).cost,
    cast_time: (p) => castValues(p, section, quickPct).time,
  }
  return sort.by === 'custom' ? powers : sortLikeSheets(powers, cell[sort.by], sort.direction)
}

/** Una scheda per tipo di potere: "Miracoli", "Incantesimi"… La barra resta ferma in alto: scorre solo l'elenco. */
export function PowersTab({ sheet, section }: { sheet: CharacterSheet; section: PowerSection }) {
  const isMaster = useIsMaster(sheet.campaign_id)
  const [search, setSearch] = useState('')
  const [quickCast, setQuickCast] = useState(false)
  const [dialog, setDialog] = useState<DialogState>(null)
  const ready = useDeferredMount()

  const quickPct = quickCastPercent(skillLevel(sheet, 'lancio_rapido'))
  const activeQuickPct = quickCast ? quickPct : 0

  // Ordinamento di questa sezione, salvato col personaggio (senza riga: Personalizzato)
  const setSort = useSetPowerSort(sheet.id)
  const saved = sheet.character_power_sorts.find((s) => s.kind === section.kind)
  const sortBy = saved?.power_sort_by ?? 'custom'
  const sortDirection = saved?.power_sort_direction ?? 'asc'

  const all = useMemo(() => sheet.character_powers.filter((p) => p.kind === section.kind), [sheet.character_powers, section.kind])
  const powers = useMemo(() => {
    const query = search.trim().toLowerCase()
    const found = query
      ? all.filter((p) => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query))
      : all
    return sortPowers(found, { by: sortBy, direction: sortDirection }, section, activeQuickPct)
  }, [all, search, sortBy, sortDirection, section, activeQuickPct])

  return (
    <section className={styles.tab}>
      <div className={styles.toolbar}>
        <input
          className={`input ${styles.search}`}
          type="search"
          placeholder="Cerca…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={`Cerca ${section.label.toLowerCase()}`}
        />
        <SortMenuButton
          labels={SORT_LABELS}
          sort={{ by: sortBy, direction: sortDirection }}
          onChange={(next) =>
            setSort.mutate({ kind: section.kind, power_sort_by: next.by, power_sort_direction: next.direction })
          }
          menuLabel={`Ordina ${section.label.toLowerCase()}`}
        />
        {quickPct > 0 && (
          <button
            type="button"
            className={`${styles.quickToggle} ${quickCast ? styles.quickToggleOn : ''}`}
            aria-pressed={quickCast}
            onClick={() => setQuickCast((v) => !v)}
          >
            <QuickCastIcon aria-hidden /> Lancio Rapido {quickPct}%
          </button>
        )}
        <button className="btn btn--primary" onClick={() => setDialog({ mode: 'add' })}>
          <AddIcon aria-hidden /> Aggiungi
        </button>
      </div>

      {/* Scorre solo questa parte; la barra resta ferma */}
      <div className={styles.scroll}>
        {/* Prima la barra, poi i poteri: intanto il loader */}
        {!ready ? (
          <XeriothLoader />
        ) : powers.length === 0 ? (
          <p className="muted">{all.length === 0 ? `Nessun ${section.singular.toLowerCase()}.` : 'Nessun risultato.'}</p>
        ) : (
          <ul className={styles.list}>
            {powers.map((power) => (
              <PowerCard
                key={power.id}
                sheet={sheet}
                power={power}
                section={section}
                quickPct={activeQuickPct}
                onEdit={() => setDialog({ mode: 'edit', power })}
              />
            ))}
          </ul>
        )}
      </div>

      <PowerDialog
        sheet={sheet}
        section={section}
        isMaster={isMaster}
        open={dialog !== null}
        power={dialog?.mode === 'edit' ? dialog.power : undefined}
        onClose={() => setDialog(null)}
      />
    </section>
  )
}

interface CardProps {
  sheet: CharacterSheet
  power: PowerRow
  section: PowerSection
  /** Lancio Rapido attivo: percentuale da applicare (0 = spento). */
  quickPct: number
  onEdit: () => void
}

/**
 * Riga di un potere, sempre modificabile come sulla carta:
 * clic sul livello = lo modifichi, clic sui punti = aggiungi/togli, dado = pannello del tiro,
 * clic sul resto = descrizione; menu "⋯" (anche clic destro e pressione lunga) con le azioni.
 * L'acquisizione sta nella descrizione (freccia a destra).
 */
function PowerCard({ sheet, power, section, quickPct, onEdit }: CardProps) {
  const update = useUpdatePower(sheet.id)
  const remove = useDeletePower(sheet.id)
  const confirm = useConfirm()

  const { baseCost, quickCost, quickTime, cost, time } = castValues(power, section, quickPct)
  const shownCost = cost || '—'
  const shownTime = time || '—'

  const nextCost = skillNextCost(power.level, power.is_maxed)

  // Riuscita (nel dettaglio, come nel pannello del tiro): dado da fare adesso e totale fissato dal Master
  const successDie = powerSuccessDieNeeded(
    power.success_target,
    power.level,
    rollBonus(attributeValues(sheet)[section.attribute], power.level),
  )

  // Senza livello (NA) non si tira; sulla scheda di un altro nemmeno
  const roll = useRoll()
  const canRoll = useCanRoll()
  const rollable = power.level !== null && canRoll

  function openRoll() {
    if (!rollable) return
    roll({
      target: {
        label: power.name,
        attribute: section.attribute,
        level: power.level,
        isMaxed: power.is_maxed,
        power: { successTarget: power.success_target },
      },
    })
  }

  const row = useSheetRow({ onRoll: openRoll })
  const Chevron = row.expanded ? CollapseIcon : ExpandIcon
  const [asking, setAsking] = useState(false)

  // Raggio, area, durata: sempre a vista nel blocco Effetto ("—" se vuoti).
  // Raggio e area uguali: un valore solo che occupa entrambe le colonne.
  const range = power.range.trim()
  const area = power.area.trim()
  const duration = power.duration.trim()
  const sameRangeArea = range !== '' && range === area

  async function confirmDelete() {
    if (await confirm({ title: `Eliminare "${power.name}"?`, confirmLabel: 'Elimina' })) remove.mutate(power.id)
  }

  const menuItems: ActionMenuItem[] = [
    {
      key: 'max',
      label: power.is_maxed ? 'Togli MAX' : 'Segna come MAX',
      icon: MaxIcon,
      onSelect: () => update.mutate({ id: power.id, patch: { is_maxed: !power.is_maxed } }),
    },
    { key: 'edit', label: 'Modifica', icon: EditIcon, onSelect: onEdit, separated: true },
    { key: 'ask', label: 'Domanda al Master', icon: AskIcon, onSelect: () => setAsking(true) },
    { key: 'delete', label: 'Elimina', icon: DeleteIcon, onSelect: confirmDelete, danger: true, separated: true },
  ]

  // Clic sul numero per modificarlo (senza far partire il tiro)
  const levelValue = (
    <NoRoll>
      <NumberField
        className={styles.editable}
        label={`Livello ${power.name}`}
        value={power.level}
        nullable
        min={0}
        placeholder="NA"
        onCommit={(v) => update.mutate({ id: power.id, patch: { level: v } })}
      />
    </NoRoll>
  )

  // Gerarchia: il nome in evidenza con l'avanzamento sotto; a destra tre blocchi
  // Tiro (evidenziato, solo il livello) · Lancio · Effetto; poi dado e "⋯".
  // La riuscita sta nel pannello del tiro e nel dettaglio.
  const body = (
    <>
      <div className={styles.main}>
        <div className={styles.head}>
          <span className={styles.name}>{power.name}</span>
          {power.is_special && <span className={styles.badgeSpecial}>Speciale</span>}
          {power.granted_by && <span className={styles.badgeGranted}>{power.granted_by}</span>}
          <ThreadDot characterId={sheet.id} targetType="power" targetId={power.id} />
          <EditMark characterId={sheet.id} filters={[{ type: 'power', id: power.id }]} />
        </div>

        {power.is_maxed ? (
          // Al MAX la scritta prende il posto della barra
          <span className={styles.maxLine}>MAX</span>
        ) : (
          <ProgressLine
            name={power.name}
            value={power.advancement}
            max={nextCost}
            onChange={(v) => update.mutate({ id: power.id, patch: { advancement: v } })}
          />
        )}
      </div>

      <div className={styles.blocks}>
        <div className={`${styles.block} ${styles.blockRoll}`}>
          <Stat label="Liv" strong>
            {levelValue}
          </Stat>
        </div>
        <div className={`${styles.block} ${styles.blockCast}`}>
          <Stat label="Costo" quick={!!quickCost} muted={shownCost === '—'} title={shownCost}>
            {shownCost}
          </Stat>
          <Stat label="Lancio" quick={!!quickTime} muted={shownTime === '—'} title={shownTime}>
            {shownTime}
          </Stat>
        </div>
        <div className={`${styles.block} ${styles.blockEffect}`}>
          {sameRangeArea ? (
            <Stat label="Raggio/Area" wide title={range}>
              {range}
            </Stat>
          ) : (
            <>
              <Stat label="Raggio" muted={!range} title={range || undefined}>
                {range || '—'}
              </Stat>
              <Stat label="Area" muted={!area} title={area || undefined}>
                {area || '—'}
              </Stat>
            </>
          )}
          <Stat label="Durata" muted={!duration} title={duration || undefined}>
            {duration || '—'}
          </Stat>
        </div>
      </div>
    </>
  )

  return (
    <li className={styles.item}>
      <div className={styles.row} {...row.rowProps}>
        <div className={styles.grid} aria-label={power.name} {...row.cellsProps}>
          {body}
          {/* Senza tiro niente dado, ma il posto resta: le icone restano in colonna */}
          <span className={styles.actions}>
            {rollable ? <RowDice label={`Tira ${power.name}`} onClick={openRoll} /> : <RowSlot />}
            <RowMore name={power.name} open={row.menu !== null} onOpen={row.openMenu} />
          </span>
        </div>
        <button
          type="button"
          className={styles.expand}
          onClick={row.toggle}
          aria-expanded={row.expanded}
          aria-label={row.expanded ? 'Chiudi descrizione' : 'Descrizione'}
        >
          <Chevron aria-hidden />
        </button>
      </div>

      {/* Creati solo quando servono */}
      {row.menu && <ActionMenu items={menuItems} label={`Azioni ${power.name}`} anchor={row.menu} onClose={row.closeMenu} />}
      {asking && (
        <Dialog open onClose={() => setAsking(false)} title="Domanda al Master" width={640}>
          <ThreadPanel
            characterId={sheet.id}
            ownerId={sheet.owner_id}
            targetType="power"
            targetId={power.id}
            defaultTitle={`${section.singular}: ${power.name}`}
          />
        </Dialog>
      )}

      <Collapse open={row.expanded}>
        <div className={styles.detail}>
          {power.description ? <p>{power.description}</p> : <p className="muted">—</p>}
          {/* Acquisizione; poi, come nell'inventario, domanda al Master, Modifica (oro) ed Elimina (rosso), solo icone */}
          <div className={styles.detailFooter}>
            <label className={styles.acquisition}>
              Acquisizione
              <NumberField
                label={`Livello di acquisizione ${power.name}`}
                value={power.acquisition_level}
                nullable
                min={1}
                max={10}
                placeholder="—"
                onCommit={(v) => update.mutate({ id: power.id, patch: { acquisition_level: v } })}
              />
            </label>
            <span className={styles.success}>
              Riuscita
              <span className={successDie === null ? styles.successMuted : undefined}>
                <b>{successDie ?? '—'}</b> dado
              </span>
              <span className={power.success_target === null ? styles.successMuted : undefined}>
                <b>{power.success_target ?? '—'}</b> totale
              </span>
            </span>
            <span className={styles.meta}>
              {quickCost && <>Senza Lancio Rapido: {baseCost} / {power.cast_time || '—'}</>}
            </span>
            <span className={styles.detailActions}>
              <AskMasterButton
                characterId={sheet.id}
                ownerId={sheet.owner_id}
                targetType="power"
                targetId={power.id}
                defaultTitle={`${section.singular}: ${power.name}`}
              />
              <button type="button" className={`btn btn--ghost btn--square ${styles.edit}`} onClick={onEdit} title="Modifica" aria-label={`Modifica ${power.name}`}>
                <EditIcon aria-hidden />
              </button>
              <button type="button" className="btn btn--ghost btn--square btn--danger" onClick={confirmDelete} title="Elimina" aria-label={`Elimina ${power.name}`}>
                <DeleteIcon aria-hidden />
              </button>
            </span>
          </div>
        </div>
      </Collapse>
    </li>
  )
}

/** Un valore della riga: etichetta sopra, numero sotto. */
function Stat({
  label,
  strong,
  muted,
  quick,
  wide,
  title,
  children,
}: {
  label: string
  strong?: boolean
  muted?: boolean
  quick?: boolean
  /** Occupa due colonne del blocco (Raggio/Area uguali). */
  wide?: boolean
  title?: string
  children: ReactNode
}) {
  return (
    <span
      className={`${styles.stat} ${strong ? styles.statStrong : ''} ${muted ? styles.statMuted : ''} ${quick ? styles.statQuick : ''} ${wide ? styles.statWide : ''}`}
      title={title}
    >
      <small>{label}</small>
      <b>{children}</b>
    </span>
  )
}
