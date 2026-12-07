import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent } from 'react'
import { CheckboxOffIcon, CheckboxOnIcon, type LucideIcon } from './icons'
import styles from './ActionMenu.module.less'

export interface ActionMenuItem {
  key: string
  label: string
  icon?: LucideIcon
  onSelect: () => void
  /** Azione distruttiva (in rosso). */
  danger?: boolean
  /** Testo piccolo a destra (es. "45 → 46"). */
  hint?: string
  /** Riga tratteggiata prima della voce. */
  separated?: boolean
  /** Voce di una scelta (es. ordinamento): true = quella attiva, false = le altre. */
  checked?: boolean
  /** Casella (es. "Equipaggiati in cima"): spuntata o no; cliccarla non chiude il menu. */
  toggled?: boolean
}

/** Dove si apre: sotto un elemento (il pulsante "⋯") o nel punto del clic destro. */
export type ActionMenuAnchor = { element: HTMLElement } | { x: number; y: number }

interface Props {
  items: ActionMenuItem[]
  /** Nome del menu, per le etichette accessibili. */
  label: string
  /** null = chiuso. */
  anchor: ActionMenuAnchor | null
  onClose: () => void
}

const GAP = 4
const EDGE = 8
const ITEMS = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

/**
 * Menu di azioni in un popover (sopra a tutto, chiuso da clic fuori ed Esc).
 * Tastiera: ↑↓ tra le voci, Home/End, Invio sceglie, Esc chiude e torna dove si era.
 */
export function ActionMenu({ items, label, anchor, onClose }: Props) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const menu = ref.current
    if (!menu) return
    const onToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === 'closed') onCloseRef.current()
    }
    menu.addEventListener('toggle', onToggle)
    return () => menu.removeEventListener('toggle', onToggle)
  }, [])

  useEffect(() => {
    const menu = ref.current
    if (!menu) return
    if (!anchor) {
      if (menu.matches(':popover-open')) menu.hidePopover()
      return
    }
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!menu.matches(':popover-open')) menu.showPopover()
    place(menu, anchor)
    menu.querySelector<HTMLElement>(ITEMS)?.focus()
  }, [anchor])

  function close() {
    ref.current?.hidePopover()
    returnFocus.current?.focus()
  }

  function choose(item: ActionMenuItem) {
    if (item.toggled === undefined) close()
    item.onSelect()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = [...(ref.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])]
    const index = entries.indexOf(document.activeElement as HTMLElement)
    const move = (next: number) => {
      event.preventDefault()
      entries[(next + entries.length) % entries.length]?.focus()
    }
    if (event.key === 'ArrowDown') move(index + 1)
    else if (event.key === 'ArrowUp') move(index - 1)
    else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(entries.length - 1)
    else if (event.key === 'Escape') {
      // Chiude solo il menu, non la finestra che lo contiene
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (event.key === 'Tab') close()
  }

  return (
    <div ref={ref} id={id} popover="auto" role="menu" aria-label={label} className={styles.menu} onKeyDown={onKeyDown}>
      {items.map((item) => {
        const Icon = item.toggled === undefined ? item.icon : item.toggled ? CheckboxOnIcon : CheckboxOffIcon
        const role = item.toggled !== undefined ? 'menuitemcheckbox' : item.checked !== undefined ? 'menuitemradio' : 'menuitem'
        return (
          <div key={item.key} role="none">
            {item.separated && <hr className={styles.separator} role="separator" />}
            <button
              type="button"
              role={role}
              aria-checked={item.toggled ?? item.checked}
              tabIndex={-1}
              className={item.danger ? styles.itemDanger : item.checked ? styles.itemChecked : styles.item}
              onClick={() => choose(item)}
            >
              {Icon && <Icon aria-hidden className={styles.icon} />}
              <span className={styles.label}>{item.label}</span>
              {item.hint && <span className={styles.hint}>{item.hint}</span>}
            </button>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Per il pulsante che apre il menu: un nuovo clic col menu aperto lo chiude.
 * Il popover si chiude da solo alla pressione fuori (anche sul pulsante) e il click che segue
 * lo riaprirebbe: se alla pressione era aperto, il click non fa niente.
 */
export function useMenuButton(open: boolean, onOpen: (element: HTMLElement) => void) {
  const wasOpen = useRef(false)
  return {
    onPointerDown: () => {
      wasOpen.current = open
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (wasOpen.current) {
        wasOpen.current = false
        return
      }
      onOpen(event.currentTarget)
    },
  }
}

/** Sotto l'elemento (allineato a destra) o nel punto del clic; sopra se in basso non c'è spazio. */
function place(menu: HTMLElement, anchor: ActionMenuAnchor) {
  const { width, height } = menu.getBoundingClientRect()
  let left: number
  let top: number
  if ('element' in anchor) {
    const box = anchor.element.getBoundingClientRect()
    left = box.right - width
    top = box.bottom + GAP
    if (top + height > window.innerHeight - EDGE) top = box.top - height - GAP
  } else {
    left = anchor.x
    top = anchor.y
    if (top + height > window.innerHeight - EDGE) top = anchor.y - height
  }
  menu.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE))}px`
  menu.style.top = `${Math.max(EDGE, top)}px`
}
