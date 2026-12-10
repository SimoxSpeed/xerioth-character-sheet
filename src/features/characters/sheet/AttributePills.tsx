import { useState } from 'react'
import { ATTRIBUTES, ATTRIBUTE_KEYS, type AttributeKey } from '../../../game/data/attributes'
import { attributeModifier, attributeNextCost } from '../../../game/rules'
import { Dialog } from '../../../components/Dialog'
import { NumberField } from '../../../components/NumberField'
import { Checkbox } from '../../../components/Checkbox'
import { DiceIcon, HiddenIcon } from '../../../components/icons'
import { parsePhysical } from '../../dice/DiceRoller'
import { useUpdateAttribute, type CharacterSheet } from '../api'
import { AskMasterButton } from '../../threads/AskMasterButton'
import { useCanRoll, useRoll } from './sheetContext'
import { ProgressLine } from './SheetBits'
import { ThreadDot } from './ThreadDot'
import { EditMark } from './EditMark'
import styles from './AttributePills.module.less'

/** Valore della caratteristica (10 se manca la riga, come nella colonna laterale). */
function attributeRow(sheet: CharacterSheet, attribute: AttributeKey) {
  const row = sheet.character_attributes.find((a) => a.attribute === attribute)
  return { value: row?.value ?? 10, advancement: row?.advancement ?? 0 }
}

/**
 * Le sei caratteristiche in pillole, dove non c'è la colonna laterale (sotto i 1100 px):
 * sigla e valore, il modificatore in una pastiglia sull'angolo. Il tocco apre il popup della caratteristica.
 */
export function AttributePills({ sheet }: { sheet: CharacterSheet }) {
  const [open, setOpen] = useState<AttributeKey | null>(null)

  return (
    <>
      <div className={styles.pills} role="group" aria-label="Caratteristiche">
        {ATTRIBUTE_KEYS.map((key) => {
          const def = ATTRIBUTES[key]
          const { value } = attributeRow(sheet, key)
          const modifier = attributeModifier(value)
          return (
            <button
              key={key}
              type="button"
              className={styles.pill}
              onClick={() => setOpen(key)}
              aria-label={`${def.label} ${value}, modificatore +${modifier}`}
              title={def.label}
            >
              <span className={styles.short}>{def.short}</span>
              <span className={styles.value}>{value}</span>
              <span className={styles.modifier}>+{modifier}</span>
              <span className={styles.marks}>
                <ThreadDot characterId={sheet.id} targetType="attribute" targetId={key} />
                <EditMark characterId={sheet.id} filters={[{ type: 'attribute', id: key }]} />
              </span>
            </button>
          )
        })}
      </div>
      {open && (
        <AttributeDialog sheet={sheet} attribute={open} onClose={() => setOpen(null)} onReopen={() => setOpen(open)} />
      )}
    </>
  )
}

/**
 * Popup di una caratteristica: ciò che ha la sua riga nella colonna laterale.
 * Valore modificabile, modificatore, avanzamento, tiro e domanda al Master.
 * "Tira il d20" tira subito: il pannello del tiro si apre col dado che rotola e la freccia per tornare qui.
 */
function AttributeDialog({
  sheet,
  attribute,
  onClose,
  onReopen,
}: {
  sheet: CharacterSheet
  attribute: AttributeKey
  onClose: () => void
  /** Riapre questo popup (la freccia "indietro" del pannello del tiro). */
  onReopen: () => void
}) {
  const update = useUpdateAttribute(sheet.id)
  const roll = useRoll()
  const canRoll = useCanRoll()
  const def = ATTRIBUTES[attribute]
  const { value, advancement } = attributeRow(sheet, attribute)
  const [hidden, setHidden] = useState(false)
  const [physical, setPhysical] = useState('')
  const physicalInvalid = physical.trim() !== '' && parsePhysical(physical) === null

  function rollNow() {
    onClose()
    roll({
      target: { label: def.label, attribute, level: null, attributeOnly: true },
      auto: { hidden, physical },
      onBack: onReopen,
    })
  }

  return (
    <Dialog open onClose={onClose} title="Dettaglio caratteristica" width={420}>
      <div className={styles.body}>
        {/* La riga della colonna laterale, ingrandita: nome, Val e Mod; sotto l'avanzamento a tutta larghezza */}
        <div className={styles.card}>
          <div className={styles.cardTop}>
            {/* Niente segnale della domanda: lo dà già il colore del pulsante in basso a destra */}
            <span className={styles.cardName}>
              {def.label}
              <EditMark characterId={sheet.id} filters={[{ type: 'attribute', id: attribute }]} />
            </span>
            <span className={styles.pair}>
              <small>Val</small>
              <NumberField
                className={styles.bigValue}
                label={def.label}
                value={value}
                min={0}
                onCommit={(v) => update.mutate({ attribute, value: v ?? 0 })}
              />
            </span>
            <span className={styles.pair}>
              <small>Mod</small>
              <span className={styles.bigModifier}>+{attributeModifier(value)}</span>
            </span>
          </div>
          <div className={styles.advancement}>
            <ProgressLine
              name={def.label}
              value={advancement}
              max={attributeNextCost(attribute, value)}
              onChange={(v) => update.mutate({ attribute, advancement: v })}
            />
          </div>
        </div>
        {/* Tira al centro, domanda al Master all'estrema destra */}
        <div className={styles.actions}>
          {/* Sulla scheda di un altro il Master non tira */}
          {canRoll && (
            <button type="button" className={`btn btn--primary ${styles.roll}`} disabled={physicalInvalid} onClick={rollNow}>
              <DiceIcon aria-hidden /> {physical.trim() ? 'Registra' : 'Tira il d20'}
            </button>
          )}
          <span className={styles.ask}>
            <AskMasterButton
              characterId={sheet.id}
              ownerId={sheet.owner_id}
              targetType="attribute"
              targetId={attribute}
              defaultTitle={`Caratteristica: ${def.label}`}
            />
          </span>
        </div>
        {/* Come nel pannello del tiro: dado fisico e tiro nascosto */}
        {canRoll && (
          <div className={styles.options}>
            <label className={styles.inline}>
              Dado fisico
              <input
                className={`input ${styles.physical}`}
                type="number"
                min={1}
                max={20}
                value={physical}
                onChange={(e) => setPhysical(e.target.value)}
                placeholder="1–20"
                aria-label="Risultato del dado fisico"
                aria-invalid={physicalInvalid}
              />
            </label>
            <Checkbox className={styles.inline} checked={hidden} onChange={setHidden}>
              <HiddenIcon aria-hidden /> Nascosto
            </Checkbox>
          </div>
        )}
      </div>
    </Dialog>
  )
}
