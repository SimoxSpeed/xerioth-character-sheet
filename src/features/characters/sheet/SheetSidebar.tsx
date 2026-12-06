import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { ActionMenu, useMenuButton, type ActionMenuAnchor } from '../../../components/ActionMenu'
import { ATTRIBUTES, ATTRIBUTE_KEYS, type AttributeKey } from '../../../game/data/attributes'
import { SUPPORT_SKILLS } from '../../../game/data/training'
import { attributeModifier, attributeNextCost, availableUnlocks } from '../../../game/rules'
import { NumberField } from '../../../components/NumberField'
import {
  AtHandIcon,
  ChargesIcon,
  DiceIcon,
  EquipIcon,
  GoToItemIcon,
  MoreIcon,
  UnequipIcon,
  itemIcon,
} from '../../../components/icons'
import { itemKind, itemRoll } from './sheetHelpers'
import { attributeValues, useUpdateAttribute, type CharacterSheet, type ItemRow } from '../api'
import { useItemActions } from './inventory/useItemActions'
import { AskMasterButton } from '../../threads/AskMasterButton'
import { useCanRoll, useRoll, useRollTrigger } from './sheetContext'
import { NoRoll, ProgressLine } from './SheetBits'
import { ThreadDot } from './ThreadDot'
import { EditMark } from './EditMark'
import styles from './SheetSidebar.module.less'

export function Box({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${styles.box} ${className ?? ''}`}>
      <h2 className={styles.caption}>{title}</h2>
      {children}
    </section>
  )
}

export function AttributesBox({ sheet }: { sheet: CharacterSheet }) {
  return (
    <Box title="Caratteristiche">
      <div className={styles.attributes} role="list">
        {ATTRIBUTE_KEYS.map((key) => (
          <AttributeRow key={key} sheet={sheet} attribute={key} />
        ))}
      </div>
    </Box>
  )
}

/**
 * Riga di una caratteristica, sempre modificabile come sulla carta:
 * clic sul valore = lo modifichi, clic sui punti = aggiungi/togli, clic sul resto = pannello del tiro.
 */
function AttributeRow({ sheet, attribute }: { sheet: CharacterSheet; attribute: AttributeKey }) {
  const update = useUpdateAttribute(sheet.id)
  const row = sheet.character_attributes.find((a) => a.attribute === attribute)
  const value = row?.value ?? 10
  const advancement = row?.advancement ?? 0
  const modifier = attributeModifier(value)
  const nextCost = attributeNextCost(attribute, value)
  const def = ATTRIBUTES[attribute]
  const trigger = useRollTrigger({ label: def.label, attribute, level: null, attributeOnly: true })
  const canRoll = useCanRoll()

  return (
    <div
      className={canRoll ? `${styles.attribute} ${styles.rollable}` : styles.attribute}
      {...(canRoll && { role: 'button', tabIndex: 0, 'aria-label': `Tira ${def.label}` })}
      {...trigger}
    >
      {/* Gerarchia: nome, valore e modificatore in evidenza; avanzamento sottile sotto il nome */}
      <span className={styles.main}>
        <span className={styles.attributeName}>
          {def.label}
          <ThreadDot characterId={sheet.id} targetType="attribute" targetId={attribute} />
          <EditMark characterId={sheet.id} filters={[{ type: 'attribute', id: attribute }]} />
        </span>
        <ProgressLine
          name={def.label}
          value={advancement}
          max={nextCost}
          onChange={(v) => update.mutate({ attribute, advancement: v })}
        />
      </span>
      <DiceIcon aria-hidden className={styles.dice} />
      {/* Etichetta accanto al numero, niente colonne da tabella */}
      <span className={styles.pair}>
        <small>Val</small>
        <NoRoll>
          <NumberField
            className={styles.value}
            label={def.label}
            value={value}
            min={0}
            onCommit={(v) => update.mutate({ attribute, value: v ?? 0 })}
          />
        </NoRoll>
      </span>
      <span className={styles.pair}>
        <small>Mod</small>
        <span className={styles.modifier}>+{modifier}</span>
      </span>
      <NoRoll className={styles.ask}>
        <AskMasterButton
          characterId={sheet.id}
          ownerId={sheet.owner_id}
          targetType="attribute"
          targetId={attribute}
          defaultTitle={`Caratteristica: ${def.label}`}
        />
      </NoRoll>
    </div>
  )
}

export function UnlocksBox({ sheet }: { sheet: CharacterSheet }) {
  const values = attributeValues(sheet)
  const skillLevels = Object.fromEntries(sheet.character_skills.map((s) => [s.skill_key ?? '', s.level]))
  const unlocks = availableUnlocks({ characterLevel: sheet.level, attributes: values, skillLevels })
  if (unlocks.length === 0) return null
  return (
    <Box title="Sbloccabili">
      <ul className={styles.unlocks}>
        {unlocks.map((key) => (
          <li key={key}>
            {SUPPORT_SKILLS.find((s) => s.key === key)?.name ?? key} <small>liv. 1</small>
          </li>
        ))}
      </ul>
    </Box>
  )
}

/** Oggetti "a portata di mano" (dal menu dell'oggetto), con quantità o cariche e il loro "Usa". */
export function AtHandBox({ sheet }: { sheet: CharacterSheet }) {
  const items = sheet.character_items.filter((i) => i.at_hand)
  return (
    <Box title="A portata di mano">
      {items.length === 0 ? (
        <p className={styles.hint}>
          Nell'inventario clicca la stellina <AtHandIcon aria-hidden /> sull'angolo dell'icona di un oggetto, oppure
          scegli <b>Metti a portata di mano</b> dal suo menu <MoreIcon aria-hidden />.
        </p>
      ) : (
        <ul className={styles.equipped}>
          {items.map((item) => (
            <AtHandRow key={item.id} sheet={sheet} item={item} />
          ))}
        </ul>
      )}
    </Box>
  )
}

function AtHandRow({ sheet, item }: { sheet: CharacterSheet; item: ItemRow }) {
  const { charged, discharged, primary } = useItemActions(sheet, item)
  const Icon = itemIcon(itemKind(item).icon)
  return (
    <li title={item.description || undefined} className={item.quantity === 0 ? styles.gone : undefined}>
      <Icon aria-hidden className={styles.slotIcon} />
      <span className={styles.itemName}>{item.name}</span>
      {/* Come nell'inventario: "×" per la quantità, fulmine e bordo blu (rosso da scarico) per le cariche */}
      {charged ? (
        <span className={discharged ? styles.countDanger : styles.countMana} title="Cariche">
          <ChargesIcon aria-hidden />
          {item.charges_remaining ?? '—'}
          {item.charges_total !== null && <small>/{item.charges_total}</small>}
        </span>
      ) : (
        <span className={styles.count} title="Quantità">
          <small>×</small>
          {item.quantity.toLocaleString('it-IT')}
        </span>
      )}
      {primary?.kind === 'use' && (
        <button
          type="button"
          className={primary.charges ? styles.useCharges : styles.use}
          aria-label={`Usa ${item.name}`}
          title="Usa"
          disabled={primary.disabled}
          onClick={primary.run}
        >
          <primary.icon aria-hidden />
        </button>
      )}
    </li>
  )
}

export function EquippedBox({ sheet }: { sheet: CharacterSheet }) {
  const equipped = sheet.character_items.filter((i) => i.equipped)
  return (
    <Box title="Equipaggiato">
      {equipped.length === 0 ? (
        <p className={styles.hint}>
          Nell'inventario clicca l'icona di un oggetto da equipaggiare, oppure il suo scudo <EquipIcon aria-hidden />.
        </p>
      ) : (
        <ul className={styles.equipped}>
          {equipped.map((item) => (
            <EquippedRow key={item.id} sheet={sheet} item={item} />
          ))}
        </ul>
      )}
    </Box>
  )
}

/**
 * Oggetto in uso: clic = pannello del tiro, se l'oggetto ne ha uno (e la scheda è la propria).
 * Menu "⋯" (anche clic destro): Disequipaggia, Vai all'oggetto.
 */
function EquippedRow({ sheet, item }: { sheet: CharacterSheet; item: ItemRow }) {
  const { toggleEquip } = useItemActions(sheet, item)
  const roll = useRoll()
  const target = itemRoll(sheet, item)?.target ?? null
  const rollable = useCanRoll() && target !== null
  const [menu, setMenu] = useState<ActionMenuAnchor | null>(null)
  const [, setParams] = useSearchParams()
  const Icon = itemIcon(itemKind(item).icon)

  function openRoll() {
    if (rollable && target) roll({ target })
  }

  // Linguetta Inventario; l'Inventario porta l'oggetto in cima e lo fa lampeggiare
  function goToItem() {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('scheda', 'inventario')
        next.set('oggetto', item.id)
        return next
      },
      { replace: true },
    )
  }

  function onClick(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('button')) return
    openRoll()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openRoll()
    }
  }

  function onContextMenu(event: MouseEvent) {
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY })
  }

  // "⋯": un nuovo clic col menu aperto lo chiude
  const menuToggle = useMenuButton(menu !== null, (element) => setMenu({ element }))

  return (
    <li
      title={item.description || undefined}
      className={rollable ? styles.rollable : undefined}
      {...(rollable && { role: 'button', tabIndex: 0, 'aria-label': `Tira ${target.label}`, onClick, onKeyDown })}
      onContextMenu={onContextMenu}
    >
      <Icon aria-hidden className={styles.slotIcon} />
      <span className={styles.itemName}>{item.name}</span>
      {rollable && <DiceIcon aria-hidden className={styles.dice} />}
      <button
        type="button"
        className={styles.more}
        aria-label={`Azioni ${item.name}`}
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        title="Azioni"
        {...menuToggle}
      >
        <MoreIcon aria-hidden />
      </button>
      {menu && (
        <ActionMenu
          label={`Azioni ${item.name}`}
          anchor={menu}
          onClose={() => setMenu(null)}
          items={[
            { key: 'unequip', label: 'Disequipaggia', icon: UnequipIcon, onSelect: toggleEquip },
            { key: 'go', label: "Vai all'oggetto", icon: GoToItemIcon, onSelect: goToItem },
          ]}
        />
      )}
    </li>
  )
}
