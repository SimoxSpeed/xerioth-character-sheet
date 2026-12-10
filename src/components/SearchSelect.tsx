import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { normalizeSearch } from '../lib/search'
import { CheckIcon, DropdownIcon, type LucideIcon } from './icons'
import styles from './SearchSelect.module.less'

export interface SearchSelectOption {
  key: string
  label: string
  icon?: LucideIcon
}

export interface SearchSelectGroup {
  label: string
  options: SearchSelectOption[]
}

/** Voce in fondo all'elenco che non è un valore ma un comando (es. "Nuova categoria"). */
export interface SearchSelectAction {
  label: string
  icon?: LucideIcon
  onSelect: () => void
}

interface Props {
  value: string | null
  onChange: (key: string) => void
  groups: SearchSelectGroup[]
  /** Nome del campo, per le etichette accessibili. */
  label: string
  placeholder?: string
  action?: SearchSelectAction
  /** Comando attaccato a sinistra del campo (es. l'icona dell'oggetto nel Tipo): il campo allora non ripete l'icona della voce. */
  prefix?: ReactNode
  /** In linea: sembra testo (tratteggio al passaggio), come i campi modificabili con un clic. */
  inline?: boolean
}

/** Spazio minimo sotto il campo prima di aprire l'elenco verso l'alto. */
const MIN_BELOW = 240
const MAX_HEIGHT = 380
const MIN_WIDTH = 260
const GAP = 4
const EDGE = 8

/**
 * Select con ricerca: voci con icona, raggruppate. L'elenco è un popover (sopra anche alle
 * finestre modali, mai tagliato dal loro scorrimento); clic fuori o Esc lo chiudono.
 * Tastiera: ↑↓ scelgono, Invio conferma.
 */
export function SearchSelect({ value, onChange, groups, label, placeholder = 'Scegli…', action, prefix, inline = false }: Props) {
  const id = useId()
  const popoverId = `${id}-popover`
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0)

  const selected = useMemo(() => groups.flatMap((g) => g.options).find((o) => o.key === value) ?? null, [groups, value])

  // Una voce si vede se il testo è nel suo nome o nel nome del suo gruppo
  const visible = useMemo(() => {
    const term = normalizeSearch(search.trim())
    return groups
      .map((g) =>
        !term || normalizeSearch(g.label).includes(term)
          ? g
          : {
            ...g,
            options: g.options.filter((o) => normalizeSearch(o.label).includes(term)),
          },
      )
      .filter((g) => g.options.length > 0)
  }, [groups, search])
  const flat = useMemo(() => visible.flatMap((g) => g.options), [visible])
  const count = flat.length + (action ? 1 : 0)

  // Posizione accanto al campo, sotto o sopra secondo lo spazio libero
  function place() {
    const trigger = triggerRef.current
    const popover = popoverRef.current
    if (!trigger || !popover) return
    const box = trigger.getBoundingClientRect()
    const below = window.innerHeight - box.bottom - EDGE
    const above = box.top - EDGE
    const up = below < MIN_BELOW && above > below
    const width = Math.min(Math.max(box.width, MIN_WIDTH), window.innerWidth - 2 * EDGE)
    popover.style.width = `${width}px`
    popover.style.left = `${Math.max(EDGE, Math.min(box.left, window.innerWidth - width - EDGE))}px`
    popover.style.top = up ? 'auto' : `${box.bottom + GAP}px`
    popover.style.bottom = up ? `${window.innerHeight - box.top + GAP}px` : 'auto'
    popover.style.maxHeight = `${Math.min(up ? above : below, MAX_HEIGHT)}px`
  }

  useEffect(() => {
    const popover = popoverRef.current
    if (!popover) return
    const onBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'open') return
      place()
      setSearch('')
      const start = groups.flatMap((g) => g.options).findIndex((o) => o.key === value)
      setActive(Math.max(0, start))
    }
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open'
      setOpen(isOpen)
      if (isOpen) inputRef.current?.focus()
    }
    popover.addEventListener('beforetoggle', onBeforeToggle)
    popover.addEventListener('toggle', onToggle)
    return () => {
      popover.removeEventListener('beforetoggle', onBeforeToggle)
      popover.removeEventListener('toggle', onToggle)
    }
  }, [groups, value])

  // Aperto: segue il campo se la finestra scorre o cambia misura
  useEffect(() => {
    if (!open) return
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  // La voce attiva resta in vista
  const activeId = optionId(active)
  useEffect(() => {
    if (open) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeId])

  function close() {
    if (isOpen()) popoverRef.current?.hidePopover()
    triggerRef.current?.focus()
  }

  const isOpen = () => popoverRef.current?.matches(':popover-open') ?? false

  // Clic sul campo: apre o chiude. Col mouse il clic fuori dall'elenco lo chiude già al rilascio,
  // prima del clic: conta com'era quando il puntatore è sceso, o si riaprirebbe subito.
  const openAtPointerDown = useRef<boolean | null>(null)
  function toggle() {
    const wasOpen = openAtPointerDown.current ?? isOpen()
    openAtPointerDown.current = null
    if (wasOpen) close()
    else popoverRef.current?.showPopover()
  }

  function choose(index: number) {
    const option = flat[index]
    close()
    if (option) onChange(option.key)
    else if (action && index === flat.length) action.onSelect()
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(i + 1, count - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Enter':
        // Dentro un form: Invio sceglie la voce, non salva
        event.preventDefault()
        if (count > 0) choose(active)
        break
      case 'Escape':
        // Chiude solo l'elenco, non la finestra che lo contiene
        event.preventDefault()
        event.stopPropagation()
        close()
        break
    }
  }

  // Il focus resta nella ricerca anche cliccando su voci e titoli dei gruppi
  function keepFocus(event: MouseEvent) {
    if (event.target !== inputRef.current) event.preventDefault()
  }

  let index = 0
  const SelectedIcon = selected?.icon

  return (
    <div className={inline ? styles.wrapInline : prefix ? styles.wrapJoined : styles.wrap}>
      {prefix}
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={popoverId}
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        onPointerDown={() => {
          openAtPointerDown.current = isOpen()
        }}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            popoverRef.current?.showPopover()
          }
        }}
      >
        {SelectedIcon && !prefix && <SelectedIcon aria-hidden className={styles.triggerIcon} />}
        <span className={selected ? styles.value : styles.placeholder}>{selected?.label ?? placeholder}</span>
        <DropdownIcon aria-hidden className={styles.chevron} />
      </button>

      <div ref={popoverRef} id={popoverId} popover="auto" className={styles.popover} onMouseDown={keepFocus}>
        <input
          ref={inputRef}
          type="search"
          className={`input ${styles.search}`}
          placeholder="Cerca…"
          role="combobox"
          aria-label={`Cerca ${label.toLowerCase()}`}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={count > 0 ? optionId(active) : undefined}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setActive(0)
          }}
          onKeyDown={onSearchKeyDown}
          onBlur={(e) => {
            // Tab fuori dall'elenco: si chiude
            if (e.relatedTarget && !popoverRef.current?.contains(e.relatedTarget)) popoverRef.current?.hidePopover()
          }}
        />
        <div className={styles.listbox} id={listId} role="listbox" aria-label={label}>
          {/* Scorrono solo le voci; il comando resta fermo in fondo */}
          <div className={styles.list}>
            {visible.map((group) => (
              <div key={group.label} role="group" aria-label={group.label}>
                <div className={styles.groupLabel} aria-hidden>
                  {group.label}
                </div>
                {group.options.map((option) => {
                  const i = index++
                  const Icon = option.icon
                  const isSelected = option.key === value
                  return (
                    <div
                      key={option.key}
                      id={optionId(i)}
                      role="option"
                      aria-selected={isSelected}
                      className={`${styles.option} ${i === active ? styles.active : ''} ${isSelected ? styles.selected : ''}`}
                      onMouseMove={() => i !== active && setActive(i)}
                      onClick={() => choose(i)}
                    >
                      {Icon && <Icon aria-hidden className={styles.optionIcon} />}
                      <span className={styles.optionLabel}>{option.label}</span>
                      {isSelected && <CheckIcon aria-hidden className={styles.check} />}
                    </div>
                  )
                })}
              </div>
            ))}
            {visible.length === 0 && <p className={styles.empty}>Nessun risultato</p>}
          </div>
          {action && (
            <div
              id={optionId(flat.length)}
              role="option"
              aria-selected={false}
              className={`${styles.option} ${styles.action} ${active === flat.length ? styles.active : ''}`}
              onMouseMove={() => active !== flat.length && setActive(flat.length)}
              onClick={() => choose(flat.length)}
            >
              {action.icon && <action.icon aria-hidden className={styles.optionIcon} />}
              <span className={styles.optionLabel}>{action.label}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
