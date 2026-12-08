import { useEffect, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { useConfirm } from './confirm'
import { confirmDiscard, firstDirty, UnsavedRegistryContext, type GuardSet } from './unsavedChanges'

/**
 * Con un modulo non salvato aperto: i link e "indietro" del browser chiedono conferma nello stile
 * dell'app (confermando si fa la navigazione richiesta); ricaricare o chiudere la scheda mostrano
 * l'avviso del browser.
 */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [guards] = useState<GuardSet>(() => new Set())
  const confirm = useConfirm()

  // Solo cambiando pagina: le linguette della scheda cambiano solo i parametri dell'indirizzo
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname && firstDirty(guards) !== undefined,
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    const guard = firstDirty(guards)
    if (!guard) {
      blocker.proceed()
      return
    }
    let active = true
    void confirmDiscard(confirm, guard.texts).then((ok) => {
      if (!active) return
      if (ok) blocker.proceed()
      else blocker.reset()
    })
    return () => {
      active = false
    }
  }, [blocker, guards, confirm])

  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!firstDirty(guards)) return
      event.preventDefault()
      // Browser meno recenti: serve anche returnValue
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [guards])

  return <UnsavedRegistryContext.Provider value={guards}>{children}</UnsavedRegistryContext.Provider>
}
