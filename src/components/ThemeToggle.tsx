import { useState } from 'react'
import { applySettings, readLocalSettings, writeLocalSettings, type Theme } from '../features/settings/preferences'
import { MoonIcon, SunIcon } from './icons'

/**
 * Cambio tema sulle pagine senza accesso (/accesso, /privacy): aggiorna solo la copia nel browser.
 * Dopo l'accesso il tema si sceglie nelle Impostazioni.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => readLocalSettings().theme)

  function toggle() {
    const next = { ...readLocalSettings(), theme: theme === 'dark' ? ('light' as const) : ('dark' as const) }
    setTheme(next.theme)
    applySettings(next)
    writeLocalSettings(next)
  }

  return (
    <button
      type="button"
      className="btn btn--ghost btn--icon"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
      title={theme === 'dark' ? 'Tema chiaro' : 'Tema scuro'}
    >
      {theme === 'dark' ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
    </button>
  )
}
