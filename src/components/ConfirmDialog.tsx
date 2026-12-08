import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ConfirmContext, type Confirm, type ConfirmOptions } from './confirm'
import { Dialog } from './Dialog'
import styles from './ConfirmDialog.module.less'

interface Request extends ConfirmOptions {
  resolve: (ok: boolean) => void
}

/** Finestra di conferma dell'app; si usa con `useConfirm()`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null)
  const requestRef = useRef<Request | null>(null)

  const finish = useCallback((ok: boolean) => {
    requestRef.current?.resolve(ok)
    requestRef.current = null
    setRequest(null)
  }, [])

  const confirm = useCallback<Confirm>(
    (options) =>
      new Promise<boolean>((resolve) => {
        // Una domanda alla volta: quella nuova sostituisce la vecchia, che vale "no"
        requestRef.current?.resolve(false)
        const next = { ...options, resolve }
        requestRef.current = next
        setRequest(next)
      }),
    [],
  )

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={request !== null} onClose={() => finish(false)} title={request?.title ?? ''} width={420}>
        {request && (
          <div className={styles.actions}>
            <button type="button" className="btn btn--ghost" onClick={() => finish(false)} data-autofocus>
              {request.cancelLabel ?? 'Annulla'}
            </button>
            <button type="button" className={`btn ${styles.danger}`} onClick={() => finish(true)}>
              {request.confirmLabel}
            </button>
          </div>
        )}
      </Dialog>
    </ConfirmContext.Provider>
  )
}
