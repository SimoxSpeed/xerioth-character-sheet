import { useState, type FormEvent } from 'react'
import { Dialog } from '../../../../components/Dialog'
import { DeleteIcon, IconChoiceIcon } from '../../../../components/icons'
import { DEFAULT_CATEGORY_ICON, ITEM_ICON_LABELS, type ItemIconName } from '../../../../game/data/items'
import {
  useAddItemCategory,
  useDeleteItemCategory,
  useUpdateItemCategory,
  type CharacterSheet,
  type ItemCategoryRow,
} from '../../api'
import { useConfirm } from '../../../../components/confirm'
import { useChanged, useUnsavedChanges } from '../../../../components/unsavedChanges'
import { saved, visibleError } from '../../../masterEdits/gate'
import formStyles from '../powers/PowerDialog.module.less'
import { ItemIconButton } from './ItemIconButton'
import { Property, PropertyList, TitleField } from './PropertyList'
import styles from './CategoryDialog.module.less'

interface Props {
  sheet: CharacterSheet
  open: boolean
  /** Categoria da modificare; assente = nuova. */
  category?: ItemCategoryRow
  onClose: () => void
}

export function CategoryDialog({ sheet, open, category, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title={category ? 'Modifica categoria' : 'Nuova categoria'} width={560}>
      <CategoryForm key={category?.id ?? 'new'} sheet={sheet} category={category} onDone={onClose} />
    </Dialog>
  )
}

const normalizeName = (s: string) => s.trim().toLowerCase()

function CategoryForm({
  sheet,
  category,
  onDone,
}: {
  sheet: CharacterSheet
  category?: ItemCategoryRow
  onDone: () => void
}) {
  const add = useAddItemCategory(sheet.id)
  const update = useUpdateItemCategory(sheet.id)
  const remove = useDeleteItemCategory(sheet.id)
  const confirm = useConfirm()
  const [name, setName] = useState(category?.name ?? '')
  const [icon, setIcon] = useState<string>(category?.icon ?? DEFAULT_CATEGORY_ICON)
  const guard = useUnsavedChanges(useChanged({ name, icon }))

  const taken = sheet.character_item_categories.some(
    // Esclusa anche quella appena creata: entra nella scheda prima che la finestra si chiuda
    (c) => c.id !== category?.id && c.id !== add.variables?.id && normalizeName(c.name) === normalizeName(name),
  )
  const pending = add.isPending || update.isPending || remove.isPending
  const error = visibleError(add.error ?? update.error ?? remove.error)
  const itemCount = category ? sheet.character_items.filter((i) => i.category_id === category.id).length : 0

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const fields = { name: name.trim(), icon }
    if (category) {
      if (await saved(update.mutateAsync({ id: category.id, patch: fields }))) onDone()
      return
    }
    const id = crypto.randomUUID()
    if (await saved(add.mutateAsync({ ...fields, id }))) {
      onDone()
    }
  }

  async function onDelete() {
    if (!category) return
    const question =
      itemCount > 0
        ? `Eliminare la categoria "${category.name}" e ${itemCount === 1 ? 'il suo oggetto' : `i suoi ${itemCount} oggetti`}?`
        : `Eliminare la categoria "${category.name}"?`
    if (!(await confirm({ title: question, confirmLabel: 'Elimina' }))) return
    if (await saved(remove.mutateAsync(category.id))) onDone()
  }

  return (
    <form className={formStyles.form} onSubmit={onSubmit}>
      {/* Come la finestra dell'oggetto: il nome come titolo, poi le proprietà */}
      <TitleField value={name} onChange={setName} placeholder="Nome della categoria" label="Nome" />
      {taken && <p className="error-box">Esiste già una categoria con questo nome.</p>}

      <PropertyList>
        <Property icon={IconChoiceIcon} label="Icona">
          <span className={styles.iconChoice}>
            <ItemIconButton value={icon} onChange={(next) => next && setIcon(next)} />
            <span className={styles.iconName}>{ITEM_ICON_LABELS[icon as ItemIconName] ?? icon}</span>
          </span>
        </Property>
      </PropertyList>

      {error && <p className="error-box">Errore: {error.message}</p>}

      <div className={styles.actions}>
        {category && (
          <button type="button" className="btn btn--ghost btn--danger" onClick={onDelete} disabled={pending}>
            <DeleteIcon aria-hidden /> Elimina
          </button>
        )}
        <span className={styles.spacer} />
        <button type="button" className="btn btn--ghost" onClick={() => void guard.cancel(onDone)}>
          Annulla
        </button>
        <button className="btn btn--primary" type="submit" disabled={!name.trim() || taken || pending}>
          {category ? 'Salva' : 'Crea'}
        </button>
      </div>
    </form>
  )
}
