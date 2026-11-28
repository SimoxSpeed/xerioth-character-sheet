// Impostazioni correnti per i componenti (fuori dai componenti per l'HMR). Le fornisce SettingsGate.
import { createContext, useContext } from 'react'
import type { Settings } from './preferences'

export interface SettingsContextValue {
  /** Impostazioni salvate: quelle che valgono nell'app. */
  settings: Settings
  /** Salva nell'account; solo se riesce valgono nell'app e nella copia del browser. */
  save: (next: Settings) => Promise<boolean>
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

/** Impostazioni dell'utente (dentro SettingsGate). */
export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings fuori da SettingsGate')
  return value
}
