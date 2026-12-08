import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Checkbox } from '../../../../components/Checkbox'
import { Dialog } from '../../../../components/Dialog'
import { CHARGES_CONTROL_WIDTH, QUANTITY_CONTROL_WIDTH, QuantityControl } from '../../../../components/QuantityControl'
import { SearchSelect, type SearchSelectGroup } from '../../../../components/SearchSelect'
import {
  AddIcon,
  ChargesIcon,
  CloseIcon,
  DiceIcon,
  EquipIcon,
  GoldIcon,
  ITEM_ICONS,
  ItemCategoryIcon,
  ItemTypeIcon,
  QuantityIcon,
  itemIcon,
} from '../../../../components/icons'
import { ATTRIBUTES, ATTRIBUTE_KEYS, type AttributeKey } from '../../../../game/data/attributes'
import {
  ITEM_SECTIONS,
  ITEM_TYPES,
  ITEM_TYPE_BY_KEY,
  isItemTypeKey,
  type ItemSection,
  type ItemTypeKey,
} from '../../../../game/data/items'
import { guessItemType, suggestedEquippable } from '../../../../game/rules'
import { useSettings } from '../../../settings/store'
import { useAddItem, useAddItemCategory, useUpdateItem, type CharacterSheet, type ItemRow } from '../../api'
import { useChanged, useUnsavedChanges } from '../../../../components/unsavedChanges'
import { saved, visibleError } from '../../../masterEdits/gate'
import { NewCategoryField, newCategoryDraft, type NewCategoryDraft } from './NewCategoryField'
import { ItemIconButton } from './ItemIconButton'
import { Property, PropertyList, TitleField } from './PropertyList'
import { skillDisplayName, typeKind } from '../sheetHelpers'
import formStyles from '../powers/PowerDialog.module.less'
import styles from './ItemDialog.module.less'

interface Props {
  sheet: CharacterSheet
  open: boolean
  item?: ItemRow
  /** Oggetto nuovo: categoria già scelta (quella del gruppo da cui si aggiunge). */
  category?: ItemCategoryChoice
  onClose: () => void
}

export function ItemDialog({ sheet, open, item, category, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title={item ? 'Modifica oggetto' : 'Nuovo oggetto'} width={640}>
      <ItemForm
        key={item?.id ?? `new-${categoryKey(category ?? null)}`}
        sheet={sheet}
        item={item}
        initial={category}
        onDone={onClose}
      />
    </Dialog>
  )
}

/** Categoria: un gruppo fisso oppure una categoria personalizzata. */
export type ItemCategoryChoice = { section: ItemSection } | { categoryId: string }
type Category = ItemCategoryChoice

// Chiavi della select della categoria: "section:<gruppo>" o "category:<id>"
const SECTION_PREFIX = 'section:'
const CATEGORY_PREFIX = 'category:'
const normalizeName = (s: string) => s.trim().toLowerCase()

const categoryKey = (c: Category | null) =>
  c === null ? null : 'section' in c ? `${SECTION_PREFIX}${c.section}` : `${CATEGORY_PREFIX}${c.categoryId}`
const categoryFromKey = (key: string): Category | null =>
  key.startsWith(CATEGORY_PREFIX)
    ? { categoryId: key.slice(CATEGORY_PREFIX.length) }
    : key.startsWith(SECTION_PREFIX)
      ? { section: key.slice(SECTION_PREFIX.length) as ItemSection }
      : null

// Chiavi della select del tiro: "skill:<id>" o "attribute:<caratteristica>"
const SKILL_PREFIX = 'skill:'
const ATTRIBUTE_PREFIX = 'attribute:'

function initialRoll(item: ItemRow | undefined): string | null {
  if (item?.skill_id) return `${SKILL_PREFIX}${item.skill_id}`
  if (item?.roll_attribute) return `${ATTRIBUTE_PREFIX}${item.roll_attribute}`
  return null
}

function rollFields(key: string | null): Pick<ItemRow, 'skill_id' | 'roll_attribute'> {
  if (key?.startsWith(SKILL_PREFIX)) return { skill_id: key.slice(SKILL_PREFIX.length), roll_attribute: null }
  if (key?.startsWith(ATTRIBUTE_PREFIX))
    return { skill_id: null, roll_attribute: key.slice(ATTRIBUTE_PREFIX.length) as AttributeKey }
  return { skill_id: null, roll_attribute: null }
}

function initialCategory(item: ItemRow | undefined): Category | null {
  if (item?.category_id) return { categoryId: item.category_id }
  if (item?.section) return { section: item.section }
  return null
}

/** Categoria predefinita di un tipo: quella in cui il tipo sta di solito. */
const defaultCategory = (type: ItemTypeKey | null): Category | null =>
  type ? { section: ITEM_TYPE_BY_KEY[type].section } : null

function ItemForm({
  sheet,
  item,
  initial,
  onDone,
}: {
  sheet: CharacterSheet
  item?: ItemRow
  initial?: Category
  onDone: () => void
}) {
  const add = useAddItem(sheet.id)
  const update = useUpdateItem(sheet.id)
  const quantityStyle = useSettings().settings.quantityControl
  const categories = sheet.character_item_categories

  const [name, setName] = useState(item?.name ?? '')
  const [type, setType] = useState<ItemTypeKey | null>(() => (isItemTypeKey(item?.item_type) ? item.item_type : null))
  // Finché l'utente non sceglie a mano: il nome deduce il tipo, il tipo preseleziona la categoria
  const [typePicked, setTypePicked] = useState(!!item)
  // Dal gruppo da cui si aggiunge: la categoria è già scelta e il tipo non la cambia
  const [category, setCategory] = useState<Category | null>(() => initialCategory(item) ?? initial ?? null)
  const [categoryPicked, setCategoryPicked] = useState(!!item || !!initial)
  const [icon, setIcon] = useState<string | null>(item?.icon ?? null)
  // Equipaggiabile: obbligatorio; si propone da tipo e categoria finché l'utente non lo sceglie a mano
  const [equippable, setEquippable] = useState<boolean | null>(() =>
    item ? item.equippable : suggestedEquippable(null, initial && 'section' in initial ? initial.section : null),
  )
  const [equippablePicked, setEquippablePicked] = useState(!!item)
  const [equipped, setEquipped] = useState(item?.equipped ?? false)
  const [roll, setRoll] = useState<string | null>(() => initialRoll(item))
  const [quantity, setQuantity] = useState(item?.quantity ?? 1)
  const [remaining, setRemaining] = useState(item?.charges_remaining ?? null)
  const [total, setTotal] = useState(item?.charges_total ?? null)
  const [value, setValue] = useState(item?.value ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [notes, setNotes] = useState(item?.notes ?? '')
  // Nuova categoria scritta al posto del campo Categoria: si crea solo salvando l'oggetto.
  // Chiusa con la ✕, torna la categoria di prima e il focus va sul campo.
  const addCategory = useAddItemCategory(sheet.id)
  const [newCategory, setNewCategory] = useState<NewCategoryDraft | null>(null)
  const categoryBeforeNew = useRef<Category | null>(null)
  const categoryFieldRef = useRef<HTMLDivElement>(null)
  const wasNewCategory = useRef(false)
  useEffect(() => {
    const open = newCategory !== null
    if (wasNewCategory.current && !open) categoryFieldRef.current?.querySelector<HTMLElement>('button')?.focus()
    wasNewCategory.current = open
  }, [newCategory])
  const newCategoryTaken =
    newCategory !== null &&
    categories.some((c) => c.id !== newCategory.id && normalizeName(c.name) === normalizeName(newCategory.name))
  const newCategoryInvalid = newCategory !== null && (newCategory.name.trim() === '' || newCategoryTaken)

  const changed = useChanged({
    name,
    type,
    // la categoria nuova ha un id a caso: conta solo che ci sia, con nome e icona
    category: newCategory ? null : category,
    newCategory: newCategory && { name: newCategory.name, icon: newCategory.icon },
    icon,
    equippable,
    equipped,
    roll,
    quantity,
    remaining,
    total,
    value,
    description,
    notes,
  })
  const guard = useUnsavedChanges(changed)

  const pending = add.isPending || update.isPending || addCategory.isPending
  const error = visibleError(addCategory.error ?? add.error ?? update.error)
  const kind = typeKind(type)
  const grouping =
    category === null
      ? null
      : 'section' in category
        ? { section: category.section, category_id: null }
        : { section: null, category_id: category.categoryId }
  const canEquip = equippable === true
  const hasCharges = remaining !== null || total !== null

  // Tipi raggruppati per la loro categoria predefinita
  const typeGroups = useMemo(
    (): SearchSelectGroup[] =>
      ITEM_SECTIONS.map((section) => ({
        label: section.label,
        options: ITEM_TYPES.filter((t) => t.section === section.key).map((t) => ({
          key: t.key,
          label: t.label,
          icon: ITEM_ICONS[t.icon],
        })),
      })),
    [],
  )

  // Tiro: le capacità del personaggio (A-Z), in fondo le caratteristiche
  const skills = sheet.character_skills
  const rollGroups = useMemo(
    (): SearchSelectGroup[] => [
      {
        label: 'Capacità',
        options: skills
          .map((s) => ({ key: `${SKILL_PREFIX}${s.id}`, label: skillDisplayName(s) }))
          .sort((a, b) => a.label.localeCompare(b.label, 'it')),
      },
      {
        label: 'Caratteristiche',
        options: ATTRIBUTE_KEYS.map((k) => ({ key: `${ATTRIBUTE_PREFIX}${k}`, label: ATTRIBUTES[k].label })),
      },
    ],
    [skills],
  )

  // Categorie: le tre fisse, poi le personalizzate del personaggio
  const categoryGroups = useMemo(
    (): SearchSelectGroup[] => [
      {
        label: 'Categorie',
        options: ITEM_SECTIONS.map((s) => ({
          key: `${SECTION_PREFIX}${s.key}`,
          label: s.label,
          icon: ITEM_ICONS[s.icon],
        })),
      },
      {
        label: 'Personalizzate',
        options: categories.map((c) => ({ key: `${CATEGORY_PREFIX}${c.id}`, label: c.name, icon: itemIcon(c.icon) })),
      },
    ],
    [categories],
  )

  // Nuova proposta di Equipaggiabile, se l'utente non l'ha ancora scelto
  function suggest(nextType: ItemTypeKey | null, nextCategory: Category | null) {
    if (equippablePicked) return
    setEquippable(suggestedEquippable(nextType, nextCategory && 'section' in nextCategory ? nextCategory.section : null))
  }

  function chooseType(next: ItemTypeKey | null) {
    setType(next)
    const nextCategory = categoryPicked ? category : defaultCategory(next)
    if (!categoryPicked) setCategory(nextCategory)
    suggest(next, nextCategory)
  }

  function onNameChange(next: string) {
    setName(next)
    if (!typePicked) chooseType(guessItemType(next))
  }

  function pickCategory(next: Category | null) {
    setCategory(next)
    setCategoryPicked(true)
    suggest(type, next)
  }

  function startNewCategory() {
    const draft = newCategoryDraft()
    categoryBeforeNew.current = category
    setNewCategory(draft)
    pickCategory({ categoryId: draft.id })
  }

  function cancelNewCategory() {
    setNewCategory(null)
    setCategory(categoryBeforeNew.current)
    suggest(type, categoryBeforeNew.current)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!type || !grouping || equippable === null || newCategoryInvalid) return
    // Prima la categoria nuova (se un salvataggio precedente non l'ha già creata), poi l'oggetto
    if (newCategory && !categories.some((c) => c.id === newCategory.id)) {
      const created = await saved(
        addCategory.mutateAsync({ id: newCategory.id, name: newCategory.name.trim(), icon: newCategory.icon }),
      )
      if (!created) return
    }
    const fields = {
      item_type: type,
      section: grouping.section,
      category_id: grouping.category_id,
      equippable,
      equipped: canEquip ? equipped : false,
      // Il tiro si sceglie solo in modifica; non equipaggiabile = nessun tiro
      ...(item ? rollFields(canEquip ? roll : null) : {}),
      name: name.trim(),
      // Uguale a quella del tipo (es. dopo aver cambiato tipo): nessuna icona personalizzata
      icon: icon === kind.icon ? null : icon,
      quantity,
      charges_remaining: remaining,
      charges_total: total,
      value: value.trim() || null,
      description: description.trim(),
      notes: notes.trim(),
    }
    const done = await saved(item ? update.mutateAsync({ id: item.id, patch: fields }) : add.mutateAsync(fields))
    if (done) onDone()
  }

  return (
    <>
      <form className={formStyles.form} onSubmit={onSubmit}>
        {/* Testa: il nome come titolo, "In uso" a destra (solo in modifica, se la categoria equipaggia) */}
        <TitleField value={name} onChange={onNameChange} placeholder="Nome dell'oggetto" label="Nome">
          {item && canEquip && (
            <Checkbox checked={equipped} onChange={setEquipped}>
              In uso
            </Checkbox>
          )}
        </TitleField>

        {/* Proprietà: etichetta a sinistra, valore a destra */}
        <PropertyList>
          <Property icon={ItemTypeIcon} label="Tipo">
            <SearchSelect
              label="Tipo"
              placeholder="Scegli il tipo…"
              value={type}
              onChange={(key) => {
                if (!isItemTypeKey(key)) return
                setTypePicked(true)
                chooseType(key)
              }}
              groups={typeGroups}
              prefix={<ItemIconButton value={icon} fallback={kind} onChange={setIcon} />}
            />
          </Property>

          <Property icon={ItemCategoryIcon} label="Categoria">
            {newCategory ? (
              <NewCategoryField
                value={newCategory}
                onChange={setNewCategory}
                taken={newCategoryTaken}
                onCancel={cancelNewCategory}
              />
            ) : (
              <div ref={categoryFieldRef} className={styles.contents}>
                <SearchSelect
                  label="Categoria"
                  placeholder="Scegli la categoria…"
                  value={categoryKey(category)}
                  onChange={(key) => pickCategory(categoryFromKey(key))}
                  groups={categoryGroups}
                  action={{ label: 'Nuova categoria', icon: AddIcon, onSelect: startNewCategory }}
                />
              </div>
            )}
          </Property>

          {/* Obbligatorio: senza proposta (es. Oggetto magico in Varie) si sceglie prima di salvare */}
          <Property icon={EquipIcon} label="Equipaggiabile">
            <div className={styles.segmented} role="radiogroup" aria-label="Equipaggiabile">
              {[
                { value: true, label: 'Sì' },
                { value: false, label: 'No' },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={equippable === o.value}
                  className={equippable === o.value ? styles.segmentActive : styles.segment}
                  onClick={() => {
                    setEquippable(o.value)
                    setEquippablePicked(true)
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Property>

          {/* Solo in modifica e se equipaggiabile: doppio clic sulla riga = pannello di questo tiro */}
          {item && canEquip && (
            <Property icon={DiceIcon} label="Tiro">
              <span className={styles.roll}>
                <SearchSelect label="Tiro" placeholder="Nessuno" value={roll} onChange={setRoll} groups={rollGroups} />
                {roll && (
                  <button
                    type="button"
                    className={styles.clear}
                    aria-label="Togli il tiro"
                    title="Togli il tiro"
                    onClick={() => setRoll(null)}
                  >
                    <CloseIcon aria-hidden />
                  </button>
                )}
              </span>
            </Property>
          )}

          <Property icon={QuantityIcon} label="Quantità">
            {/* Larga come nell'inventario */}
            <span className={styles.control} style={{ width: QUANTITY_CONTROL_WIDTH[quantityStyle] }}>
              <QuantityControl
                variant={quantityStyle}
                label={name || 'oggetto'}
                value={quantity}
                onChange={setQuantity}
              />
            </span>
          </Property>

          {/* Cariche: il controllo dell'inventario; vuoto = tratteggiato, compilato = X per toglierle */}
          <Property icon={ChargesIcon} label="Cariche">
            <span className={styles.charges}>
              <span className={styles.control} style={{ width: CHARGES_CONTROL_WIDTH[quantityStyle] }}>
                <QuantityControl
                  variant={quantityStyle}
                  noun="cariche"
                  marker={<ChargesIcon aria-hidden />}
                  tone="mana"
                  empty={!hasCharges}
                  label={name || 'oggetto'}
                  value={remaining}
                  max={total}
                  onChange={setRemaining}
                  total={{
                    value: total,
                    onChange: (v) => {
                      setTotal(v)
                      if (v !== null && remaining !== null && remaining > v) setRemaining(v)
                    },
                  }}
                />
              </span>
              {hasCharges && (
                <button
                  type="button"
                  className={styles.clear}
                  aria-label="Togli le cariche"
                  title="Togli le cariche"
                  onClick={() => {
                    setRemaining(null)
                    setTotal(null)
                  }}
                >
                  <CloseIcon aria-hidden />
                </button>
              )}
            </span>
          </Property>

          <Property icon={GoldIcon} label="Valore">
            <input
              className="input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="es. 5.000 mo, ($$)"
              aria-label="Valore"
            />
          </Property>
        </PropertyList>

        <label className="field">
          <span>Descrizione</span>
          <textarea
            className="textarea"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Note</span>
          <textarea className="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>

        {error && <p className="error-box">Errore: {error.message}</p>}

        <div className={formStyles.actions}>
          <button type="button" className="btn btn--ghost" onClick={() => void guard.cancel(onDone)}>
            Annulla
          </button>
          <button className="btn btn--primary" type="submit" disabled={!name.trim() || !type || !grouping || equippable === null || newCategoryInvalid || pending}>
            {item ? 'Salva' : 'Aggiungi'}
          </button>
        </div>
      </form>
    </>
  )
}

