import { useMemo, useState } from 'react'
import { ATTRIBUTES, ATTRIBUTE_KEYS, type AttributeKey } from '../../../../game/data/attributes'
import { useCatalog } from '../../../catalog/store'
import { attributeModifier, skillNextCost, sortLikeSheets } from '../../../../game/rules'
import { ActionMenu, type ActionMenuItem } from '../../../../components/ActionMenu'
import { Collapse } from '../../../../components/Collapse'
import { Dialog } from '../../../../components/Dialog'
import { NumberField } from '../../../../components/NumberField'
import { XeriothLoader } from '../../../../components/XeriothLoader'
import { useDeferredMount } from '../../../../lib/useDeferredMount'
import {
  ATTRIBUTE_ICONS,
  AddIcon,
  AskIcon,
  CollapseIcon,
  DeleteIcon,
  EditIcon,
  ExpandIcon,
  MaxIcon,
} from '../../../../components/icons'
import {
  attributeValues,
  useDeleteSkill,
  useSetSkillSort,
  useUpdateSkill,
  type CharacterSheet,
  type SkillRow,
  type SkillSortBy,
} from '../../api'
import { AskMasterButton, ThreadPanel } from '../../../threads/AskMasterButton'
import { skillDisplayName } from '../sheetHelpers'
import { useCanRoll, useRoll } from '../sheetContext'
import { NoRoll, ProgressLine } from '../SheetBits'
import { RowDice, RowMore, RowSlot } from '../RowActions'
import { SortMenuButton, type SortChoice } from '../SortMenuButton'
import { useSheetRow } from '../useSheetRow'
import { ThreadDot } from '../ThreadDot'
import { EditMark } from '../EditMark'
import { useConfirm } from '../../../../components/confirm'
import { AddSkillDialog, EditSkillDialog } from './AddSkillDialog'
import styles from './SkillsTab.module.less'

/** Un gruppo della vista: le capacità di una caratteristica. */
interface Group {
  key: AttributeKey
  skills: SkillRow[]
  sort: SortChoice<SkillSortBy>
}

const SORT_LABELS: Record<SkillSortBy, string> = {
  custom: 'Personalizzato',
  name: 'Alfabetico',
  level: 'Livello',
}

/** Ordina come Google Fogli (NA è un testo, come nella scheda); Personalizzato = l'ordine salvato (sort_order). */
function sortSkills(skills: SkillRow[], sort: SortChoice<SkillSortBy>): SkillRow[] {
  if (sort.by === 'custom') return skills
  const cell = sort.by === 'name' ? (s: SkillRow) => skillDisplayName(s) : (s: SkillRow) => s.level ?? 'NA'
  return sortLikeSheets(skills, cell, sort.direction)
}

/**
 * Capacità a sezioni, una per caratteristica, come i gruppi dell'Inventario: riquadro col nastro
 * (icona, nome, valore e modificatore) che resta in alto scorrendo, con Aggiungi e l'ordinamento del gruppo.
 * Dado = tiro, livello e avanzamento sempre a vista.
 * Con la colonna laterale la barra resta ferma in alto e scorre solo la lista; sotto i 1100 px scorre il pannello.
 */
export function SkillsTab({ sheet }: { sheet: CharacterSheet }) {
  const [search, setSearch] = useState('')
  const [attributeFilter, setAttributeFilter] = useState<AttributeKey | ''>('')
  // Aggiungi dalla barra (nessuna caratteristica) o dal nastro di un gruppo (catalogo già filtrato)
  const [adding, setAdding] = useState<{ attribute?: AttributeKey } | null>(null)
  const setSort = useSetSkillSort(sheet.id)
  const ready = useDeferredMount()

  const attributes = attributeValues(sheet)

  // Ogni gruppo col suo ordinamento, salvato col personaggio; con un filtro solo quel gruppo
  const groups = useMemo((): Group[] => {
    const query = search.trim().toLowerCase()
    const all = ATTRIBUTE_KEYS.filter((key) => !attributeFilter || key === attributeFilter).map((key) => {
      const row = sheet.character_attributes.find((a) => a.attribute === key)
      const sort = { by: row?.skill_sort_by ?? 'custom', direction: row?.skill_sort_direction ?? 'asc' }
      const found = sheet.character_skills.filter(
        (s) => s.attribute === key && (!query || skillDisplayName(s).toLowerCase().includes(query)),
      )
      return { key, sort, skills: sortSkills(found, sort) }
    })
    // Con la ricerca, i gruppi senza risultati spariscono; senza, i vuoti restano con "—"
    return query ? all.filter((g) => g.skills.length > 0) : all
  }, [sheet.character_skills, sheet.character_attributes, search, attributeFilter])

  return (
    <section className={styles.tab}>
      <div className={styles.toolbar}>
        <input
          className={`input ${styles.search}`}
          type="search"
          placeholder="Cerca…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Cerca capacità"
        />
        <div className={styles.chips} role="group" aria-label="Caratteristica">
          <button type="button" className={!attributeFilter ? styles.chipActive : styles.chip} onClick={() => setAttributeFilter('')}>
            Tutte
          </button>
          {ATTRIBUTE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className={attributeFilter === k ? styles.chipActive : styles.chip}
              onClick={() => setAttributeFilter(attributeFilter === k ? '' : k)}
              title={ATTRIBUTES[k].label}
            >
              {ATTRIBUTES[k].short}
            </button>
          ))}
        </div>
        {/* Sempre visibile: aggiungere apre una finestra, non c'è rischio di tocchi accidentali */}
        <button className="btn btn--primary" onClick={() => setAdding({})}>
          <AddIcon aria-hidden /> Aggiungi
        </button>
      </div>

      {/* Con la colonna laterale scorre solo questa parte e la barra resta ferma */}
      <div className={styles.scroll}>
        {/* Prima la barra, poi le capacità: intanto il loader */}
        {!ready && <XeriothLoader />}
        {/* Due colonne bilanciate (non "columns" CSS: ricalcolerebbe tutto a ogni passaggio del mouse) */}
        {ready && (
          <div className={styles.groups}>
            {splitColumns(groups).map((column, i) => (
              <div key={i} className={styles.column}>
                {column.map((group) => {
                  const label = ATTRIBUTES[group.key].label
                  const Icon = ATTRIBUTE_ICONS[group.key]
                  const value = attributes[group.key]
                  return (
                    <section key={group.key} className={styles.group} aria-label={label}>
                      {/* Cima del riquadro col nastro: scorrendo resta in alto finché c'è il gruppo */}
                      <div className={styles.groupTop}>
                        <header className={styles.groupHeader}>
                          <h3>
                            <Icon aria-hidden className={styles.groupIcon} />
                            {label}
                            <span className={styles.groupValue}>
                              {value} <small>+{attributeModifier(value)}</small>
                            </span>
                          </h3>
                          <span className={styles.groupActions}>
                            {/* Su telefono solo il "+" */}
                            <button
                              type="button"
                              className={`btn btn--primary ${styles.add}`}
                              aria-label={`Aggiungi a ${label}`}
                              title="Aggiungi"
                              onClick={() => setAdding({ attribute: group.key })}
                            >
                              <AddIcon aria-hidden /> <span>Aggiungi</span>
                            </button>
                            <SortMenuButton
                              labels={SORT_LABELS}
                              sort={group.sort}
                              onChange={(next) =>
                                setSort.mutate({ attribute: group.key, skill_sort_by: next.by, skill_sort_direction: next.direction })
                              }
                              menuLabel={`Ordina ${label}`}
                              compact
                              className={styles.sort}
                            />
                          </span>
                        </header>
                      </div>
                      <ul className={styles.list}>
                        {group.skills.map((skill) => (
                          <SkillItem key={skill.id} sheet={sheet} skill={skill} />
                        ))}
                      </ul>
                      {group.skills.length === 0 && <p className={`muted ${styles.empty}`}>—</p>}
                    </section>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {ready && groups.length === 0 && <p className="muted">Nessun risultato.</p>}
      </div>

      <AddSkillDialog sheet={sheet} open={adding !== null} attribute={adding?.attribute} onClose={() => setAdding(null)} />
    </section>
  )
}

/** Divide i gruppi in due colonne con circa lo stesso numero di righe (titoli compresi), in ordine. */
function splitColumns(groups: Group[]): [Group[], Group[]] {
  // Un gruppo vuoto occupa comunque una riga ("—")
  const weight = (g: Group) => Math.max(1, g.skills.length) + 1.5
  const total = groups.reduce((s, g) => s + weight(g), 0)
  let acc = 0
  let cut = groups.length
  for (let i = 0; i < groups.length; i++) {
    const w = weight(groups[i]!)
    // Il gruppo va a sinistra se il suo centro cade nella prima metà.
    if (acc + w / 2 > total / 2) {
      cut = i
      break
    }
    acc += w
  }
  return [groups.slice(0, cut), groups.slice(cut)]
}

interface ItemProps {
  sheet: CharacterSheet
  skill: SkillRow
}

/**
 * Riga di una capacità, sempre modificabile come sulla carta:
 * clic sul livello = lo modifichi, clic sui punti = aggiungi/togli, dado = pannello del tiro,
 * clic sul resto = descrizione; menu "⋯" (anche clic destro e pressione lunga) con le azioni.
 */
function SkillItem({ sheet, skill }: ItemProps) {
  const update = useUpdateSkill(sheet.id)
  const remove = useDeleteSkill(sheet.id)
  const confirm = useConfirm()
  const [asking, setAsking] = useState(false)
  const [editing, setEditing] = useState(false)

  const name = skillDisplayName(skill)
  const definition = useCatalog().skill(skill.skill_key)
  const description = skill.description || definition?.description || ''
  const nextCost = skillNextCost(skill.level, skill.is_maxed)
  const roll = useRoll()
  const canRoll = useCanRoll()

  function openRoll() {
    if (!canRoll) return
    roll({ target: { label: name, attribute: skill.attribute, level: skill.level, isMaxed: skill.is_maxed } })
  }

  const row = useSheetRow({ onRoll: openRoll })
  const Chevron = row.expanded ? CollapseIcon : ExpandIcon

  async function confirmDelete() {
    if (await confirm({ title: `Rimuovere "${name}"?`, confirmLabel: 'Rimuovi' })) remove.mutate(skill.id)
  }

  const toggleMax = () => update.mutate({ id: skill.id, patch: { is_maxed: !skill.is_maxed } })

  // Le capacità del catalogo non si modificano (nome, descrizione e caratteristica sono del manuale)
  const editable = skill.skill_key === null
  const menuItems: ActionMenuItem[] = [
    { key: 'max', label: skill.is_maxed ? 'Togli MAX' : 'Segna come MAX', icon: MaxIcon, onSelect: toggleMax },
    ...(editable ? [{ key: 'edit', label: 'Modifica', icon: EditIcon, onSelect: () => setEditing(true), separated: true }] : []),
    { key: 'ask', label: 'Domanda al Master', icon: AskIcon, onSelect: () => setAsking(true), separated: !editable },
    { key: 'delete', label: 'Elimina', icon: DeleteIcon, onSelect: confirmDelete, danger: true, separated: true },
  ]

  const nameBlock = (
    <span className={styles.name}>
      {name}
      <ThreadDot characterId={sheet.id} targetType="skill" targetId={skill.id} />
      <EditMark characterId={sheet.id} filters={[{ type: 'skill', id: skill.id }]} />
    </span>
  )

  return (
    <li className={`${styles.item} ${skill.is_maxed ? styles.maxed : ''}`}>
      <div className={styles.row} {...row.rowProps}>
        {/* Gerarchia: nome e livello in evidenza; avanzamento sottile sotto il nome; dado e "⋯" a destra */}
        <div className={`${styles.cells} ${styles.playCells}`} aria-label={name} {...row.cellsProps}>
          <span className={styles.main}>
            {nameBlock}
            {/* Al MAX la scritta prende il posto della barra */}
            {skill.is_maxed ? (
              <span className={styles.maxLine}>MAX</span>
            ) : (
              <ProgressLine
                name={name}
                value={skill.advancement}
                max={nextCost}
                onChange={(v) => update.mutate({ id: skill.id, patch: { advancement: v } })}
              />
            )}
          </span>
          {/* "Liv" sopra, il numero sotto: clic sul numero per modificarlo */}
          <span className={styles.levelPair}>
            <small>Liv</small>
            <NoRoll>
              <NumberField
                className={styles.levelValue}
                label={`Livello ${name}`}
                value={skill.level}
                nullable
                min={0}
                placeholder="NA"
                onCommit={(v) => update.mutate({ id: skill.id, patch: { level: v } })}
              />
            </NoRoll>
          </span>
          {/* Sulla scheda di un altro niente dado, ma il posto resta: le icone restano in colonna */}
          <span className={styles.actions}>
            {canRoll ? <RowDice label={`Tira ${name}`} onClick={openRoll} /> : <RowSlot />}
            <RowMore name={name} open={row.menu !== null} onOpen={row.openMenu} />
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
      {row.menu && <ActionMenu items={menuItems} label={`Azioni ${name}`} anchor={row.menu} onClose={row.closeMenu} />}
      {asking && (
        <Dialog open onClose={() => setAsking(false)} title="Domanda al Master" width={640}>
          <ThreadPanel
            characterId={sheet.id}
            ownerId={sheet.owner_id}
            targetType="skill"
            targetId={skill.id}
            defaultTitle={`Capacità: ${name}`}
          />
        </Dialog>
      )}
      {editing && <EditSkillDialog sheet={sheet} skill={skill} onClose={() => setEditing(false)} />}

      <Collapse open={row.expanded}>
        <div className={styles.detail}>
          {description ? <p>{description}</p> : <p className="muted">—</p>}
          {/* Come nell'inventario: domanda al Master, Modifica (oro, solo personalizzate) ed Elimina (rosso), solo icone */}
          <div className={styles.detailFooter}>
            <span className={styles.meta}>{definition ? `Max ${definition.maxLevel}` : 'Personalizzata'}</span>
            <span className={styles.detailActions}>
              <AskMasterButton
                characterId={sheet.id}
                ownerId={sheet.owner_id}
                targetType="skill"
                targetId={skill.id}
                defaultTitle={`Capacità: ${name}`}
              />
              {editable && (
                <button
                  type="button"
                  className={`btn btn--ghost btn--square ${styles.edit}`}
                  onClick={() => setEditing(true)}
                  aria-label={`Modifica ${name}`}
                  title="Modifica"
                >
                  <EditIcon aria-hidden />
                </button>
              )}
              <button
                type="button"
                className="btn btn--ghost btn--square btn--danger"
                onClick={confirmDelete}
                aria-label={`Elimina ${name}`}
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
