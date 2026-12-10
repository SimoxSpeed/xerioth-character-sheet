import type { ComponentProps, ReactNode } from 'react'
import { Dialog } from '../../../components/Dialog'
import { TextField } from '../../../components/TextField'
import { classesLabel } from '../labels'
import type { CharacterSheet } from '../api'
import type { EditFilter } from '../../masterEdits/api'
import { EditMark } from './EditMark'
import { AlignmentSelect, RaceSelect } from './IdentitySelects'
import { PortraitLinkField } from './PortraitDialog'
import { XpPanel } from './VitalDialogs'
import styles from './CharacterDrawer.module.less'

interface Props {
  open: boolean
  onClose: () => void
  sheet: CharacterSheet
  /** Ritratto, lo stesso dell'intestazione del PC. */
  portrait: ReactNode
  /** Aspetto, lo stesso dell'intestazione del PC. */
  looks: ReactNode
  onPortrait: (url: string | null) => void
  onName: (name: string) => void
  onRace: (raceKey: string | null) => void
  onAlignment: (alignmentKey: string | null) => void
  xp: Omit<ComponentProps<typeof XpPanel>, 'autoFocus'>
  identityEdits: EditFilter[]
  levelEdits: EditFilter[]
}

/**
 * Telefono: tutte le informazioni del personaggio, dal tocco sul nome nella fascia.
 * Ritratto (dal link), nome, razza, allineamento, aspetto, livello ed esperienza si modificano qui; la classe no.
 */
export function CharacterDrawer({ open, onClose, sheet, portrait, looks, onPortrait, onName, onRace, onAlignment, xp, identityEdits, levelEdits }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title="Dettaglio personaggio" width={520} fullScreen>
      <div className={styles.drawer}>
        <div className={styles.who}>
          {portrait}
          <div className={styles.nameRow}>
            <span className={styles.name}>
              <TextField label="Nome" value={sheet.name} onCommit={(v) => v && onName(v)} />
            </span>
            <EditMark characterId={sheet.id} filters={identityEdits} />
          </div>
        </div>
        <PortraitLinkField value={sheet.portrait_url} onCommit={onPortrait} />

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>Classe</dt>
            <dd className={styles.fixed}>{classesLabel(sheet.character_classes)}</dd>
          </div>
          <div className={styles.field}>
            <dt>Razza</dt>
            <dd>
              <RaceSelect value={sheet.race_key} onChange={onRace} />
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Allineamento</dt>
            <dd>
              <AlignmentSelect value={sheet.alignment_key} onChange={onAlignment} />
            </dd>
          </div>
        </dl>

        <div className={styles.looks}>{looks}</div>

        <section className={styles.level}>
          <h3 className={styles.caption}>
            Livello ed esperienza
            <EditMark characterId={sheet.id} filters={levelEdits} />
          </h3>
          <XpPanel {...xp} autoFocus={false} compact />
        </section>
      </div>
    </Dialog>
  )
}
