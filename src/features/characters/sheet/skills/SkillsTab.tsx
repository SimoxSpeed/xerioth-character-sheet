import { useMemo, useState } from 'react'
import { ATTRIBUTES, ATTRIBUTE_KEYS, type AttributeKey } from '../../../../game/data/attributes'
import { useCatalog } from '../../../catalog/store'
import { attributeModifier, skillNextCost } from '../../../../game/rules'
import { ActionMenu, type ActionMenuItem } from '../../../../components/ActionMenu'
import { Collapse } from '../../../../components/Collapse'
import { Dialog } from '../../../../components/Dialog'
import { NumberField } from '../../../../components/NumberField'
import {
  AddIcon,
  AskIcon,
  GroupIcon,
  CollapseIcon,
  DeleteIcon,
  EditIcon,
  ExpandIcon,
  MaxIcon,
} from '../../../../components/icons'
import {
  attributeValues,
  useDeleteSkill,
  useUpdateSkill,
  type CharacterSheet,
  type SkillRow,
} from '../../api'
import { AskMasterButton, ThreadPanel } from '../../../threads/AskMasterButton'
import { skillDisplayName } from '../sheetHelpers'
import { useCanRoll, useRoll } from '../sheetContext'
import { NoRoll, ProgressLine } from '../SheetBits'
import { RowDice, RowMore, RowSlot } from '../RowActions'
import { useSheetRow } from '../useSheetRow'
import { ThreadDot } from '../ThreadDot'
import { EditMark } from '../EditMark'
import { AddSkillDialog, EditSkillDialog } from './AddSkillDialog'
import styles from './SkillsTab.module.less'

/** Capacità raggruppate per caratteristica: dado = tiro, livello e avanzamento sempre a vista. */
export function SkillsTab({ sheet }: { sheet: CharacterSheet }) {
  const [search, setSearch] = useState('')
  const [attributeFilter, setAttributeFilter] = useState<AttributeKey | ''>('')
  const [adding, setAdding] = useState(false)

  const attributes = attributeValues(sheet)

  const skills = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sheet.character_skills.filter(
      (s) =>
        (!attributeFilter || s.attribute === attributeFilter) &&
        (!query || skillDisplayName(s).toLowerCase().includes(query)),
    )
  }, [sheet.character_skills, search, attributeFilter])

  const [grouped, setGrouped] = useState(readGrouped)
  function toggleGrouped() {
    const next = !grouped
    setGrouped(next)
    try {
      localStorage.setItem(GROUPED_KEY, next ? '1' : '0')
    } catch {
      // Memoria del browser non disponibile: la scelta vale solo per questa visita.
    }
  }

  const groups = ATTRIBUTE_KEYS.map((key) => ({ key, skills: skills.filter((s) => s.attribute === key) })).filter(
    (g) => g.skills.length > 0,
  )

  // Senza gruppi: elenco unico in ordine alfabetico, diviso a metà fra le due colonne.
  const sorted = [...skills].sort((a, b) => skillDisplayName(a).localeCompare(skillDisplayName(b), 'it'))
  const half = Math.ceil(sorted.length / 2)
  const flatColumns = [sorted.slice(0, half), sorted.slice(half)]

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
        <button
          type="button"
          className={`${styles.groupToggle} ${grouped ? styles.groupToggleOn : ''}`}
          aria-pressed={grouped}
          onClick={toggleGrouped}
        >
          <GroupIcon aria-hidden /> Raggruppa
        </button>
        {/* Sempre visibile: aggiungere apre una finestra, non c'è rischio di tocchi accidentali */}
        <button className="btn btn--primary" onClick={() => setAdding(true)}>
          <AddIcon aria-hidden /> Aggiungi
        </button>
      </div>

      {/* Due colonne bilanciate (non "columns" CSS: ricalcolerebbe tutto a ogni passaggio del mouse) */}
      {!grouped && (
        <div className={styles.groups}>
          {flatColumns.map((column, i) => (
            <ul key={i} className={`${styles.list} ${styles.flatList}`}>
              {column.map((skill) => (
                <SkillItem key={skill.id} sheet={sheet} skill={skill} showAttribute />
              ))}
            </ul>
          ))}
        </div>
      )}

      {grouped && (
      <div className={styles.groups}>
        {splitColumns(groups).map((column, i) => (
          <div key={i} className={styles.column}>
            {column.map((group) => (
              <div key={group.key} className={styles.group}>
                <h3 className={styles.groupTitle}>
                  <span>
                    {ATTRIBUTES[group.key].label}
                    <span className={styles.groupValue}>
                      {attributes[group.key]} <small>+{attributeModifier(attributes[group.key])}</small>
                    </span>
                  </span>
                </h3>
                <ul className={styles.list}>
                  {group.skills.map((skill) => (
                    <SkillItem key={skill.id} sheet={sheet} skill={skill} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      )}

      {skills.length === 0 && (
        <p className="muted">{sheet.character_skills.length === 0 ? 'Nessuna capacità.' : 'Nessun risultato.'}</p>
      )}

      <AddSkillDialog sheet={sheet} open={adding} onClose={() => setAdding(false)} />
    </section>
  )
}

const GROUPED_KEY = 'xerioth.capacita.raggruppa'

/** Scelta "Raggruppa" ricordata nel browser (predefinito: raggruppate). */
function readGrouped(): boolean {
  try {
    return localStorage.getItem(GROUPED_KEY) !== '0'
  } catch {
    return true
  }
}

/** Divide i gruppi in due colonne con circa lo stesso numero di righe (titoli compresi), in ordine. */
function splitColumns<T extends { skills: unknown[] }>(groups: T[]): [T[], T[]] {
  const weight = (g: T) => g.skills.length + 1.5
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
  /** Elenco senza gruppi: sigla della caratteristica accanto al nome. */
  showAttribute?: boolean
}

/**
 * Riga di una capacità, sempre modificabile come sulla carta:
 * clic sul livello = lo modifichi, clic sui punti = aggiungi/togli, dado = pannello del tiro,
 * clic sul resto = descrizione; menu "⋯" (anche clic destro e pressione lunga) con le azioni.
 */
function SkillItem({ sheet, skill, showAttribute = false }: ItemProps) {
  const update = useUpdateSkill(sheet.id)
  const remove = useDeleteSkill(sheet.id)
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

  function confirmDelete() {
    if (window.confirm(`Rimuovere "${name}"?`)) remove.mutate(skill.id)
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
      {showAttribute && (
        <span className={styles.attrTag} title={ATTRIBUTES[skill.attribute].label}>
          {ATTRIBUTES[skill.attribute].short}
        </span>
      )}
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
