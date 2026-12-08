import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  /** La domanda, es. "Rimuovere "Spada"?". */
  title: string
  /** Pulsante rosso, il gesto da cui non si torna indietro: "Elimina", "Scarta"… */
  confirmLabel: string
  /** Pulsante che lascia le cose come sono. */
  cancelLabel?: string
}

export type Confirm = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<Confirm>(() => Promise.resolve(false))

/** Chiede conferma nello stile dell'app (al posto di `window.confirm`): `true` se si procede. */
export function useConfirm() {
  return useContext(ConfirmContext)
}
