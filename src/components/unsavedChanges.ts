import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useConfirm, type Confirm } from './confirm'

/** Testi della conferma prima di perdere qualcosa. */
export interface DiscardTexts {
  title: string
  /** Pulsante che fa restare (quello rosso è sempre "Scarta"). */
  keep: string
}

export const DISCARD_CHANGES: DiscardTexts = { title: 'Scartare le modifiche?', keep: 'Torna a modificare' }

/** Un modulo aperto: sa se ha qualcosa di non salvato. */
export interface UnsavedGuard {
  isDirty: () => boolean
  texts: DiscardTexts
}

export type GuardSet = Set<UnsavedGuard>

/** Tutti i moduli aperti nell'app: per la navigazione e per l'avviso del browser. */
export const UnsavedRegistryContext = createContext<GuardSet | null>(null)
/** I moduli dentro una finestra: per ✕, Esc e clic fuori. */
export const DialogGuardsContext = createContext<GuardSet | null>(null)

/** Il primo modulo con modifiche non salvate, se c'è. */
export function firstDirty(guards: GuardSet | null): UnsavedGuard | undefined {
  if (!guards) return undefined
  for (const guard of guards) if (guard.isDirty()) return guard
  return undefined
}

/** Chiede se scartare; `true` se si procede. */
export function confirmDiscard(confirm: Confirm, texts: DiscardTexts): Promise<boolean> {
  return confirm({ title: texts.title, confirmLabel: 'Scarta', cancelLabel: texts.keep })
}

/** `true` se `values` non è più uguale a com'era alla prima visualizzazione. */
export function useChanged(values: unknown): boolean {
  const [initial] = useState(() => JSON.stringify(values))
  return JSON.stringify(values) !== initial
}

/**
 * Modulo con modifiche non salvate (`dirty`): uscire dalla pagina, chiudere la finestra o ricaricare
 * chiedono prima conferma.
 * - `cancel(action)`: per Annulla; chiede conferma se serve, poi esegue `action`.
 * - `release()`: dopo un salvataggio riuscito, prima di navigare altrove.
 */
export function useUnsavedChanges(dirty: boolean, texts: DiscardTexts = DISCARD_CHANGES) {
  const confirm = useConfirm()
  const registry = useContext(UnsavedRegistryContext)
  const dialogGuards = useContext(DialogGuardsContext)
  const dirtyRef = useRef(dirty)
  const released = useRef(false)

  useEffect(() => {
    dirtyRef.current = dirty
  })

  const guard = useMemo<UnsavedGuard>(() => ({ isDirty: () => dirtyRef.current && !released.current, texts }), [texts])

  useEffect(() => {
    registry?.add(guard)
    dialogGuards?.add(guard)
    return () => {
      registry?.delete(guard)
      dialogGuards?.delete(guard)
    }
  }, [registry, dialogGuards, guard])

  return useMemo(
    () => ({
      release() {
        released.current = true
      },
      async cancel(action: () => void) {
        if (guard.isDirty() && !(await confirmDiscard(confirm, texts))) return
        released.current = true
        action()
      },
    }),
    [guard, confirm, texts],
  )
}
