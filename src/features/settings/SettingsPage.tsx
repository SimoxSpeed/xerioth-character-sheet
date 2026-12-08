import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { QUANTITY_CONTROL_WIDTH, QuantityControl } from '../../components/QuantityControl'
import { useUnsavedChanges } from '../../components/unsavedChanges'
import {
  ATTRIBUTE_ICON_CREDITS,
  ATTRIBUTE_ICONS,
  BackIcon,
  MoonIcon,
  SunIcon,
  UndoIcon,
} from '../../components/icons'
import { ATTRIBUTES, ATTRIBUTE_KEYS } from '../../game/data/attributes'
import { FONT_PRESETS } from '../../styles/fonts'
import {
  QUANTITY_CONTROL_STYLES,
  applySettings,
  type QuantityControlStyle,
  type Settings,
  type Theme,
} from './preferences'
import { useSettings } from './store'
import styles from './SettingsPage.module.less'

const QUANTITY_LABELS: Record<QuantityControlStyle, string> = {
  pill: 'A · Pillola unica',
  hover: 'B · −/+ al passaggio',
  spin: 'C · Frecce verticali',
  scrub: 'D · Maniglia',
}

const THEMES: { key: Theme; label: string; icon: typeof SunIcon }[] = [
  { key: 'light', label: 'Chiaro', icon: SunIcon },
  { key: 'dark', label: 'Scuro', icon: MoonIcon },
]

/** Righe di prova: valori veri dell'inventario di Omnia, non toccano le schede. */
const SAMPLE_ROWS = [
  { name: 'Afrodisiaco (Jareth)', quantity: 20000 },
  { name: 'Pozione del Ritorno', quantity: 0 },
  { name: 'Spada elfica +5', quantity: 1 },
]

const sameSettings = (a: Settings, b: Settings) =>
  a.theme === b.theme && a.font === b.font && a.quantityControl === b.quantityControl

export function SettingsPage() {
  const { settings: saved, save } = useSettings()
  // Bozza: si vede subito sulla pagina, vale nell'app solo dopo Salva ed esci
  const [settings, setSettings] = useState(saved)
  const [saving, setSaving] = useState(false)
  const update = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))
  const dirty = !sameSettings(settings, saved)
  // Indietro, i link e "indietro" del browser chiedono conferma se qualcosa è cambiato
  const guard = useUnsavedChanges(dirty)

  useLayoutEffect(() => applySettings(settings), [settings])

  // Uscendo senza salvare torna l'aspetto salvato
  const savedRef = useRef(saved)
  useLayoutEffect(() => {
    savedRef.current = saved
  }, [saved])
  useLayoutEffect(() => () => applySettings(savedRef.current), [])

  const navigate = useNavigate()
  const location = useLocation()
  // Aperta direttamente (nessuna pagina precedente): si va alla home
  const leave = () => (location.key === 'default' ? void navigate('/') : void navigate(-1))

  async function onSaveAndExit() {
    setSaving(true)
    if (await save(settings)) {
      savedRef.current = settings
      guard.release()
      leave()
    } else setSaving(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.inner}>
          <h1>Impostazioni</h1>

          <section className={styles.box} aria-labelledby="settings-look">
            <h2 id="settings-look" className={styles.caption}>
              Aspetto
            </h2>

            <div className={styles.field}>
              <span className={styles.label}>Tema</span>
              <div className={styles.segmented} role="radiogroup" aria-label="Tema">
                {THEMES.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={settings.theme === key}
                    className={settings.theme === key ? styles.segmentActive : styles.segment}
                    onClick={() => update({ theme: key })}
                  >
                    <Icon aria-hidden /> {label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Caratteri</span>
              <div className={styles.fonts} role="radiogroup" aria-label="Caratteri">
                {FONT_PRESETS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="radio"
                    aria-checked={settings.font === f.key}
                    className={settings.font === f.key ? styles.cardActive : styles.card}
                    onClick={() => update({ font: f.key })}
                  >
                    <span className={styles.fontName} style={{ fontFamily: f.display }}>
                      {f.label}
                    </span>
                    <span className={styles.fontSample} style={{ fontFamily: f.body }}>
                      Spada elfica +5 · Corrosione 23
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.box} aria-labelledby="settings-inventory">
            <h2 id="settings-inventory" className={styles.caption}>
              Inventario · Quantità
            </h2>
            <div className={styles.quantities} role="radiogroup" aria-label="Quantità">
              {QUANTITY_CONTROL_STYLES.map((style) => (
                <QuantityChoice
                  key={style}
                  style={style}
                  selected={settings.quantityControl === style}
                  onSelect={() => update({ quantityControl: style })}
                />
              ))}
            </div>
          </section>

          <section className={styles.box} aria-labelledby="settings-credits">
            <h2 id="settings-credits" className={styles.caption}>
              Crediti
            </h2>
            <div className={styles.field}>
              <span className={styles.label}>Icone delle caratteristiche</span>
              <ul className={styles.credits}>
                {ATTRIBUTE_KEYS.map((key) => {
                  const Icon = ATTRIBUTE_ICONS[key]
                  const credit = ATTRIBUTE_ICON_CREDITS[key]
                  return (
                    <li key={key}>
                      <Icon aria-hidden className={styles.creditIcon} />
                      <span className={styles.creditAttribute}>{ATTRIBUTES[key].label}</span>
                      <a href={credit.url} target="_blank" rel="noreferrer">
                        {credit.title}
                      </a>
                      <span className={styles.creditAuthor}>{credit.author}</span>
                    </li>
                  )
                })}
              </ul>
              <p className={styles.creditLicense}>
                <a href="https://game-icons.net" target="_blank" rel="noreferrer">
                  game-icons.net
                </a>
                {' · '}
                <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
                  CC BY 3.0
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBar}>
            <button type="button" className="btn btn--ghost" disabled={!dirty || saving} onClick={() => setSettings(saved)}>
              <UndoIcon aria-hidden /> Ripristina
            </button>
            <span className={styles.footerActions}>
              <button type="button" className="btn" disabled={saving} onClick={leave}>
                <BackIcon aria-hidden /> Indietro
              </button>
              <button type="button" className="btn btn--primary" disabled={!dirty || saving} onClick={onSaveAndExit}>
                {saving ? 'Salvataggio…' : 'Salva ed esci'}
              </button>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

/** Uno stile della quantità con le sue righe di prova, da usare prima di sceglierlo. */
function QuantityChoice({ style, selected, onSelect }: { style: QuantityControlStyle; selected: boolean; onSelect: () => void }) {
  const [values, setValues] = useState(() => SAMPLE_ROWS.map((r) => r.quantity))

  return (
    <div className={selected ? styles.quantityActive : styles.quantity}>
      <button type="button" role="radio" aria-checked={selected} className={styles.quantityPick} onClick={onSelect}>
        <span className={selected ? styles.radioOn : styles.radio} aria-hidden />
        {QUANTITY_LABELS[style]}
      </button>
      <ul className={styles.sampleRows}>
        {SAMPLE_ROWS.map((row, i) => (
          <li key={row.name} className={`qty-row ${styles.sampleRow}`}>
            <span className={styles.sampleName}>{row.name}</span>
            <span className={styles.sampleQty} style={{ width: QUANTITY_CONTROL_WIDTH[style] }}>
              <QuantityControl
                variant={style}
                label={row.name}
                value={values[i] ?? 0}
                onChange={(v) => setValues((current) => current.map((old, j) => (j === i ? v : old)))}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
