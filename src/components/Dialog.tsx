import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import styles from './Dialog.module.less'
import { useConfirm } from './confirm'
import { BackIcon, CloseIcon } from './icons'
import { confirmDiscard, DialogGuardsContext, firstDirty, type GuardSet } from './unsavedChanges'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  /** Riga sotto il titolo, più discreta (es. l'oggetto da cui parte un tiro). */
  subtitle?: string
  children: ReactNode
  /** Larghezza massima in px. */
  width?: number
  /** Freccia a sinistra del titolo: torna alla finestra da cui si è arrivati. */
  onBack?: () => void
  /** Su telefono occupa tutto lo schermo invece di salire a metà. */
  fullScreen?: boolean
}

/**
 * Finestra modale basata su <dialog> (focus, Esc e sfondo gestiti dal browser).
 * Se un modulo dentro ha modifiche non salvate (`useUnsavedChanges`), ✕, Esc e clic fuori
 * chiedono prima conferma.
 */
export function Dialog({ open, onClose, title, subtitle, children, width = 720, onBack, fullScreen = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const confirm = useConfirm()
  const [guards] = useState<GuardSet>(() => new Set())
  const openRef = useRef(open)

  useEffect(() => {
    openRef.current = open
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal mette il focus sul primo pulsante (la ✕): chi vuole un campo usa data-autofocus
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  async function requestClose() {
    const guard = firstDirty(guards)
    if (guard && !(await confirmDiscard(confirm, guard.texts))) return
    onClose()
  }

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${fullScreen ? styles.fullScreen : ''}`}
      style={{ maxWidth: width }}
      onCancel={(e) => {
        // In React gli eventi di <dialog> risalgono l'albero: conta solo questa finestra
        if (e.target !== ref.current) return
        // Esc: la finestra resta aperta finché non decide requestClose
        e.preventDefault()
        void requestClose()
      }}
      onClose={(e) => {
        if (e.target !== ref.current) return
        // Chiusa dal browser senza passare da "cancel" (es. "indietro" ripetuto sul telefono):
        // con modifiche non salvate si riapre e si chiede
        if (openRef.current && firstDirty(guards)) {
          ref.current.showModal()
          void requestClose()
          return
        }
        onClose()
      }}
      onClick={(e) => {
        // clic sullo sfondo (fuori dal contenuto) chiude
        if (e.target === ref.current) void requestClose()
      }}
      aria-labelledby={titleId}
    >
      <div className={styles.inner}>
        {/* La ✕ in alto a destra, sulla riga del titolo, sempre nel suo riquadro */}
        <header className={styles.header}>
          {onBack && (
            <button type="button" className={`btn btn--icon ${styles.close}`} onClick={onBack} aria-label="Indietro">
              <BackIcon aria-hidden />
            </button>
          )}
          <div className={styles.titles}>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <button type="button" className={`btn btn--icon ${styles.close}`} onClick={() => void requestClose()} aria-label="Chiudi">
            <CloseIcon aria-hidden />
          </button>
        </header>
        <DialogGuardsContext.Provider value={guards}>
          <div className={styles.body}>{open && children}</div>
        </DialogGuardsContext.Provider>
      </div>
    </dialog>
  )
}
