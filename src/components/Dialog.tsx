import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Dialog.module.less'
import { CloseIcon } from './icons'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  /** Riga sotto il titolo, più discreta (es. l'oggetto da cui parte un tiro). */
  subtitle?: string
  children: ReactNode
  /** Larghezza massima in px. */
  width?: number
}

/** Finestra modale basata su <dialog> (focus, Esc e sfondo gestiti dal browser). */
export function Dialog({ open, onClose, title, subtitle, children, width = 720 }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal mette il focus sul primo pulsante (la ✕): chi vuole un campo usa data-autofocus
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      style={{ maxWidth: width }}
      onClose={(e) => {
        // In React "close" risale l'albero: una finestra aperta sopra questa non deve chiuderla
        if (e.target === ref.current) onClose()
      }}
      onClick={(e) => {
        // clic sullo sfondo (fuori dal contenuto) chiude
        if (e.target === ref.current) onClose()
      }}
      aria-labelledby={titleId}
    >
      <div className={styles.inner}>
        {/* La ✕ in alto a destra, sulla riga del titolo, sempre nel suo riquadro */}
        <header className={styles.header}>
          <div className={styles.titles}>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <button type="button" className={`btn btn--icon ${styles.close}`} onClick={onClose} aria-label="Chiudi">
            <CloseIcon aria-hidden />
          </button>
        </header>
        <div className={styles.body}>{open && children}</div>
      </div>
    </dialog>
  )
}
