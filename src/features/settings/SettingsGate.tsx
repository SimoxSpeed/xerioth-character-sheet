import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { useUser } from '../auth/AuthProvider'
import { useToast } from '../../components/Toast'
import { useSaveSettings, useSettingsQuery } from './api'
import { applySettings, readLocalSettings, writeLocalSettings, type Settings } from './preferences'
import { SettingsContext } from './store'
import { XeriothLoader } from '../../components/XeriothLoader'

/**
 * Mostra l'app solo dopo aver letto le impostazioni dell'account (docs/03 "Impostazioni"):
 * se la lettura non riesce, o non c'è ancora niente di salvato, valgono quelle del browser o i predefiniti.
 */
export function SettingsGate({ children }: { children: ReactNode }) {
  const user = useUser()
  // Un altro utente sullo stesso browser riparte da capo
  return (
    <SettingsLoader key={user.id} userId={user.id}>
      {children}
    </SettingsLoader>
  )
}

function SettingsLoader({ userId, children }: { userId: string; children: ReactNode }) {
  const query = useSettingsQuery(userId)
  const { mutateAsync } = useSaveSettings(userId)
  const toast = useToast()
  // Salvate in questa visita (l'account le ha confermate)
  const [changed, setChanged] = useState<Settings | null>(null)

  const { status, data } = query
  const loaded = useMemo(
    () => (status === 'success' ? (data ?? readLocalSettings()) : status === 'error' ? readLocalSettings() : null),
    [status, data],
  )
  const settings = changed ?? loaded

  // Sulla pagina e nella copia del browser, a ogni cambio
  const { theme, font, quantityControl } = settings ?? {}
  useLayoutEffect(() => {
    if (!theme || !font || !quantityControl) return
    const current = { theme, font, quantityControl }
    applySettings(current)
    writeLocalSettings(current)
  }, [theme, font, quantityControl])

  const save = useCallback(
    async (next: Settings) => {
      try {
        await mutateAsync(next)
        setChanged(next)
        return true
      } catch {
        toast({ message: 'Impostazioni non salvate' })
        return false
      }
    },
    [mutateAsync, toast],
  )

  const value = useMemo(() => (settings ? { settings, save } : null), [settings, save])

  if (!value) return <XeriothLoader />
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
