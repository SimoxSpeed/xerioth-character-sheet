import type { KeyboardEvent } from 'react'
import { CloseIcon } from '../../../../components/icons'
import { DEFAULT_CATEGORY_ICON } from '../../../../game/data/items'
import { ItemIconButton } from './ItemIconButton'
import styles from './NewCategoryField.module.less'

/** Categoria nuova scritta nel modulo dell'oggetto: si crea solo salvando l'oggetto. */
export interface NewCategoryDraft {
  id: string
  name: string
  icon: string
}

export const newCategoryDraft = (): NewCategoryDraft => ({ id: crypto.randomUUID(), name: '', icon: DEFAULT_CATEGORY_ICON })

/**
 * Al posto del campo Categoria dell'oggetto, senza una finestra sopra: icona e nome come il campo Tipo
 * e la ✕ (anche Esc) che torna subito alla scelta della categoria.
 */
export function NewCategoryField({
  value,
  onChange,
  taken,
  onCancel,
}: {
  value: NewCategoryDraft
  onChange: (value: NewCategoryDraft) => void
  /** Nome già usato da un'altra categoria. */
  taken: boolean
  onCancel: () => void
}) {
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Esc chiude solo questo campo, non la finestra
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCancel()
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <div className={styles.field}>
          <ItemIconButton value={value.icon} onChange={(icon) => icon && onChange({ ...value, icon })} />
          <input
            className={styles.input}
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            onKeyDown={onKeyDown}
            placeholder="Nome della nuova categoria"
            aria-label="Nome della nuova categoria"
            aria-invalid={taken || undefined}
            autoFocus
          />
        </div>
        <button type="button" className={styles.cancel} onClick={onCancel} aria-label="Annulla la nuova categoria" title="Annulla">
          <CloseIcon aria-hidden />
        </button>
      </div>
      {taken && <p className={styles.message}>Esiste già una categoria con questo nome.</p>}
    </div>
  )
}
