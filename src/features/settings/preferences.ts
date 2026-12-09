// Impostazioni dell'utente lato browser: predefiniti, copia nel browser e applicazione alla pagina.
// Da dove vengono e quando valgono: docs/03 "Impostazioni". Nessun React qui (si usa anche in main.tsx).
import { DEFAULT_FONT, applyFont, isFontKey } from '../../styles/fonts'

export type Theme = 'light' | 'dark'
/** Stile della quantità nell'inventario: A pillola, B −/+ al passaggio, C frecce verticali, D maniglia. */
export type QuantityControlStyle = 'pill' | 'hover' | 'spin' | 'scrub'

export interface Settings {
  theme: Theme
  font: string
  quantityControl: QuantityControlStyle
}

export const DEFAULT_SETTINGS: Settings = { theme: 'light', font: DEFAULT_FONT, quantityControl: 'pill' }

export const QUANTITY_CONTROL_STYLES: readonly QuantityControlStyle[] = ['pill', 'hover', 'spin', 'scrub']

const KEYS = { theme: 'xerioth-theme', font: 'xerioth-font', quantityControl: 'xerioth-quantity' } as const

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Copia nel browser; ciò che manca (o non è valido) prende il predefinito. */
export function readLocalSettings(): Settings {
  const theme = read(KEYS.theme)
  const font = read(KEYS.font)
  const quantity = read(KEYS.quantityControl)
  return {
    theme: theme === 'light' || theme === 'dark' ? theme : DEFAULT_SETTINGS.theme,
    font: isFontKey(font) ? font : DEFAULT_SETTINGS.font,
    quantityControl: QUANTITY_CONTROL_STYLES.includes(quantity as QuantityControlStyle)
      ? (quantity as QuantityControlStyle)
      : DEFAULT_SETTINGS.quantityControl,
  }
}

export function writeLocalSettings(settings: Settings) {
  try {
    localStorage.setItem(KEYS.theme, settings.theme)
    localStorage.setItem(KEYS.font, settings.font)
    localStorage.setItem(KEYS.quantityControl, settings.quantityControl)
  } catch {
    // Memoria del browser non disponibile: valgono per questa visita
  }
}

/** Tema e caratteri sulla pagina (la quantità la leggono i componenti). */
export function applySettings(settings: Settings) {
  const root = document.documentElement
  if (root.dataset.theme !== settings.theme) {
    // Senza transizioni per un istante: i colori nuovi arrivano subito, senza sfumare
    root.classList.add('theme-switching')
    root.dataset.theme = settings.theme
    void document.body.offsetHeight // applica ora gli stili del tema nuovo, a transizioni spente
    requestAnimationFrame(() => root.classList.remove('theme-switching'))
  }
  applyFont(settings.font)
}
