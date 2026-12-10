import {
  Activity,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useOptimistic,
  useRef,
  useState,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import { journalQuery } from '../../journal/api'
import { campaignFeedQuery, characterRollsQuery } from '../../dice/api'
import { useCharacterSheet, type CharacterSheet } from '../api'
import { useIsMaster } from '../../campaigns/api'
import { useAuth, useUser, userDisplayName } from '../../auth/AuthProvider'
import { useCharacterThreads, useCharacterThreadsRealtime } from '../../threads/api'
import { useDiceRealtime } from '../../dice/api'
import { DiceRoller, FreeRoller } from '../../dice/DiceRoller'
import { Dialog } from '../../../components/Dialog'
import {
  AccountIcon,
  AskIcon,
  BackIcon,
  DiceIcon,
  InventoryIcon,
  MoreIcon,
  PowersIcon,
  ScrollLeftIcon,
  ScrollRightIcon,
  SettingsIcon,
  SignOutIcon,
  SkillsIcon,
  StoryIcon,
  TrainingIcon,
  type LucideIcon,
} from '../../../components/icons'
import { SheetHeader } from './SheetHeader'
import { AtHandBox, AttributesBox, EquippedBox } from './SheetSidebar'
import { SkillsTab } from './skills/SkillsTab'
import { PowersTab } from './powers/PowersTab'
import { sheetPowerSections, sheetUnlocks } from './sheetHelpers'
import { InventoryTab } from './inventory/InventoryTab'
import { JournalTab } from './journal/JournalTab'
import { QuestionsTab } from './questions/QuestionsTab'
import { DiceTab } from './dice/DiceTab'
import { TrainingTab } from './training/TrainingTab'
import { CanRollContext, IsOwnerContext, RollContext, type RollRequest } from './sheetContext'
import { openEdits, useMasterEdits, useMasterEditsRealtime, type EditFilter } from '../../masterEdits/api'
import { ReasonGateProvider } from '../../masterEdits/ReasonGateProvider'

/** Tutte le modifiche segnalabili, per il badge di Domande. */
const ALL_EDITS: EditFilter[] = (
  ['character', 'class', 'attribute', 'resource', 'skill', 'power', 'item', 'item_category', 'xp'] as const
).map((type) => ({ type }))
import styles from './CharacterSheetPage.module.less'
import { XeriothLoader } from '../../../components/XeriothLoader'

type TabKey = 'capacita' | 'poteri' | 'inventario' | 'diario' | 'allenamenti' | 'domande' | 'tiri'

interface TabDef {
  key: TabKey
  label: string
  icon: LucideIcon
  badge: number | null
  /** Pallino verde: c'è una novità (Allenamenti: qualcosa da sbloccare). */
  dot?: boolean
}

/**
 * Linguette nella barra in basso su telefono: le prime tre presenti di questo elenco
 * (senza Poteri entra il Diario), così il dado resta al centro. Le altre stanno in "Altro".
 */
const PRIMARY_MOBILE: TabKey[] = ['capacita', 'poteri', 'inventario', 'diario']
const MOBILE_SLOTS = 3

/**
 * Scheda personaggio: intestazione con tutti i dati a vista, colonna delle
 * caratteristiche e sezioni a linguette. Su telefono la navigazione è in basso.
 */
export function CharacterSheetPage() {
  const { characterId = '' } = useParams()
  const { data: sheet, isPending, error } = useCharacterSheet(characterId)
  useCharacterThreadsRealtime(characterId)
  useMasterEditsRealtime(characterId)
  useDiceRealtime(sheet?.campaign_id)

  if (isPending) return <XeriothLoader />
  if (error) return <p className="error-box">Scheda non disponibile: {error.message}</p>
  // Un altro personaggio riparte da capo: pannelli aperti e loro stato sono di questa scheda
  return <Sheet key={sheet.id} sheet={sheet} />
}

function Sheet({ sheet }: { sheet: CharacterSheet }) {
  const [params, setParams] = useSearchParams()
  const user = useUser()
  const { signOut } = useAuth()
  const isMaster = useIsMaster(sheet.campaign_id)
  const { data: threads } = useCharacterThreads(sheet.id)
  const [rollRequest, setRollRequest] = useState<(RollRequest & { n: number }) | null>(null)
  const [moreOpen, setMoreOpen] = useState(false)

  const roll = useCallback((request: RollRequest) => setRollRequest((r) => ({ ...request, n: (r?.n ?? 0) + 1 })), [])

  const { data: edits } = useMasterEdits(sheet.id)

  const isOwner = sheet.owner_id === user.id
  // Badge: al giocatore le risposte da leggere, al Master le domande in attesa.
  const pendingQuestions = (threads ?? []).filter((t) => t.status === (isOwner ? 'answered' : 'open')).length

  // Modifiche del Master con il segno ancora presente (le vede solo il giocatore)
  const marked = (filters: EditFilter[]) => (isOwner ? openEdits(edits, filters).length : 0)
  const count = (n: number) => (n > 0 ? n : null)
  const skillMarks = marked([{ type: 'skill' }])
  const allMarks = marked(ALL_EDITS)

  // Una sezione per ogni tipo di potere concesso dalle classi ("Miracoli", "Incantesimi"…).
  const powerSections = sheetPowerSections(sheet)
  const tabs: TabDef[] = [
    { key: 'capacita', label: 'Capacità', icon: SkillsIcon, badge: count(skillMarks) },
    ...(powerSections.length > 0
      ? [
          {
            key: 'poteri' as const,
            label: powerSections.length === 1 ? powerSections[0]!.label : 'Poteri',
            icon: PowersIcon,
            badge: count(marked([{ type: 'power' }])),
          },
        ]
      : []),
    { key: 'inventario', label: 'Inventario', icon: InventoryIcon, badge: count(marked([{ type: 'item' }, { type: 'item_category' }])) },
    { key: 'diario', label: 'Diario', icon: StoryIcon, badge: null },
    { key: 'allenamenti', label: 'Allenamenti', icon: TrainingIcon, badge: null, dot: sheetUnlocks(sheet).length > 0 },
    // Domande: risposte da leggere più modifiche del Master da vedere
    { key: 'domande', label: 'Domande', icon: AskIcon, badge: count(pendingQuestions + allMarks) },
    { key: 'tiri', label: 'Tiri', icon: DiceIcon, badge: null },
  ]
  const urlTab = tabs.find((t) => t.key === params.get('scheda'))?.key ?? 'capacita'
  const urlPower = (powerSections.find((s) => s.kind === params.get('tipo')) ?? powerSections[0])?.kind
  const urlPanel = panelKey(urlTab, urlPower)
  // React Router cambia l'URL in una transizione: il pannello arriva quando è pronto
  // (l'inventario è pesante), intanto la linguetta scelta si accende subito
  const [panel, setPanel] = useOptimistic(urlPanel)
  const tab = panelTab(panel)

  // Tutti i pannelli (Poteri: uno per tipo). Quello su cui si atterra arriva subito; gli altri, nascosti,
  // React li prepara dopo, a bassa priorità, e restano nella pagina col loro stato (ricerca, righe aperte, scorrimento)
  const panels = tabs.flatMap((t) =>
    t.key === 'poteri' ? powerSections.map((s) => panelKey('poteri', s.kind)) : [t.key],
  )

  // Una linguetta nascosta non scarica i suoi dati: si scaricano qui, dopo la prima.
  // Un errore si ignora: la linguetta riprova (e lo mostra) quando si apre
  const queryClient = useQueryClient()
  useEffect(() => {
    const ignore = () => {}
    queryClient.query(journalQuery(sheet.id)).catch(ignore)
    queryClient.query(characterRollsQuery(sheet.id)).catch(ignore)
    queryClient.query(campaignFeedQuery(sheet.campaign_id)).catch(ignore)
  }, [queryClient, sheet.id, sheet.campaign_id])

  // Poteri riapre l'ultimo tipo scelto
  const [lastPower, setLastPower] = useState(urlPower)
  if (urlTab === 'poteri' && urlPower !== lastPower) setLastPower(urlPower)

  function go(key: TabKey, power?: string) {
    const tipo = key === 'poteri' ? (power ?? lastPower) : undefined
    startTransition(() => {
      setPanel(panelKey(key, tipo))
      setParams(tipo ? { scheda: key, tipo } : { scheda: key }, { replace: true })
    })
    setMoreOpen(false)
  }

  // Stabile per i pannelli (memo), che altrimenti si rifarebbero a ogni cambio di linguetta
  const goRef = useRef(go)
  useLayoutEffect(() => {
    goRef.current = go
  })
  const selectPower = useCallback((kind: string) => goRef.current('poteri', kind), [])

  const mobileTabs = tabs.filter((t) => PRIMARY_MOBILE.includes(t.key)).slice(0, MOBILE_SLOTS)
  const otherTabs = tabs.filter((t) => !mobileTabs.includes(t))
  const otherActive = otherTabs.some((t) => t.key === tab)
  // "Altro" somma le linguette che contiene; Domande comprende già tutte le modifiche
  const otherBadge = otherTabs.reduce((n, t) => n + (t.badge ?? 0), 0)
  const otherDot = otherTabs.some((t) => t.dot)

  return (
    // Si tira solo sui propri personaggi: il Master non tira per i giocatori.
    // Sulla scheda di un giocatore ogni modifica del Master chiede la motivazione.
    <ReasonGateProvider characterId={sheet.id} enabled={isMaster && !isOwner}>
    <IsOwnerContext.Provider value={isOwner}>
    <CanRollContext.Provider value={isOwner}>
    <RollContext.Provider value={roll}>
        <div className={styles.sheet}>
          {isMaster && !isOwner && <p className={styles.masterNote}>Vista Master</p>}

          <SheetHeader sheet={sheet} />

          <div className={styles.body}>
            {/* Colonna sinistra: scorre per conto suo */}
            <aside className={styles.sidebar}>
              <AttributesBox sheet={sheet} />
              <div className={styles.notWide}>
                <EquippedBox sheet={sheet} />
                <AtHandBox sheet={sheet} />
              </div>
            </aside>

            <section className={styles.main}>
              <TabStrip tabs={tabs} active={tab} onSelect={go} />

              {panels.map((key) => (
                <Activity key={key} mode={key === panel ? 'visible' : 'hidden'}>
                  <SheetPanel sheet={sheet} panel={key} onPower={selectPower} />
                </Activity>
              ))}
            </section>

            {/* Schermi larghi: terza colonna con l'equipaggiamento */}
            <aside className={styles.aside}>
              <EquippedBox sheet={sheet} />
              <AtHandBox sheet={sheet} />
            </aside>
          </div>

          {/* Dado per i tiri liberi (desktop) */}
          {isOwner && (
            <button type="button" className={styles.fab} onClick={() => roll({})} aria-label="Tiro libero" title="Tiro libero">
              <DiceIcon aria-hidden />
            </button>
          )}

          {/* Barra in basso (telefono), con il dado al centro */}
          <nav className={isOwner ? styles.bottomNav : `${styles.bottomNav} ${styles.bottomNavNoDice}`} data-bottom-nav aria-label="Sezioni della scheda">
            {mobileTabs.slice(0, 2).map((t) => (
              <NavButton key={t.key} tab={t} active={tab === t.key} onClick={() => go(t.key)} />
            ))}
            {isOwner && (
              <button type="button" className={styles.navDice} onClick={() => roll({})} aria-label="Tiro libero">
                <DiceIcon aria-hidden />
              </button>
            )}
            {mobileTabs.slice(2).map((t) => (
              <NavButton key={t.key} tab={t} active={tab === t.key} onClick={() => go(t.key)} />
            ))}
            <NavButton
              tab={{ key: 'tiri', label: 'Altro', icon: MoreIcon, badge: otherBadge > 0 ? otherBadge : null, dot: otherDot }}
              active={otherActive}
              onClick={() => setMoreOpen(true)}
            />
          </nav>

          <Dialog open={moreOpen} onClose={() => setMoreOpen(false)} title="Altro" width={360}>
            <div className={styles.moreList}>
              {otherTabs.map((t) => (
                <button key={t.key} type="button" className={tab === t.key ? styles.moreItemActive : styles.moreItem} onClick={() => go(t.key)}>
                  <t.icon aria-hidden />
                  {t.label}
                  {t.badge !== null && <span className={styles.badge}>{t.badge}</span>}
                  {t.dot && <NewsDot />}
                </button>
              ))}
            </div>
            {/* Su telefono l'intestazione dell'app non c'è: le sue voci stanno qui */}
            <div className={styles.moreAccount}>
              <p className={styles.moreUser}>
                <AccountIcon aria-hidden />
                <span>{userDisplayName(user)}</span>
              </p>
              <div className={styles.moreList}>
                <Link to="/impostazioni" className={styles.moreItem}>
                  <SettingsIcon aria-hidden />
                  Impostazioni
                </Link>
                <Link to="/" className={styles.moreItem}>
                  <BackIcon aria-hidden />
                  Torna alle campagne
                </Link>
                <button type="button" className={styles.moreItem} onClick={signOut}>
                  <SignOutIcon aria-hidden />
                  Esci
                </button>
              </div>
            </div>
          </Dialog>

          <Dialog
            open={rollRequest !== null}
            onClose={() => setRollRequest(null)}
            title={rollRequest?.target?.title ?? rollRequest?.target?.label ?? 'Tiro libero'}
            subtitle={rollRequest?.target?.subtitle}
            width={440}
            onBack={
              rollRequest?.onBack &&
              (() => {
                rollRequest.onBack?.()
                setRollRequest(null)
              })
            }
          >
            {rollRequest &&
              (rollRequest.target ? (
                <DiceRoller key={rollRequest.n} sheet={sheet} target={rollRequest.target} auto={rollRequest.auto} />
              ) : (
                <FreeRoller key={rollRequest.n} sheet={sheet} />
              ))}
          </Dialog>
        </div>
    </RollContext.Provider>
    </CanRollContext.Provider>
    </IsOwnerContext.Provider>
    </ReasonGateProvider>
  )
}

/** Un pannello per linguetta; per Poteri uno per tipo ("poteri:miracoli"). */
function panelKey(tab: TabKey, power: string | undefined): string {
  return tab === 'poteri' && power ? `poteri:${power}` : tab
}

function panelTab(panel: string): TabKey {
  return panel.split(':')[0] as TabKey
}

/** Linguette con la barra fissa in alto: il pannello non scorre, dentro scorre solo la lista. */
const FIXED_TABS: ReadonlySet<TabKey> = new Set(['capacita', 'poteri', 'inventario'])

interface SheetPanelProps {
  sheet: CharacterSheet
  panel: string
  onPower: (kind: string) => void
}

/** Contenuto della linguetta. Memo: un pannello nascosto non si rifà quando si cambia linguetta. */
const SheetPanel = memo(function SheetPanel({ sheet, panel, onPower }: SheetPanelProps) {
  const tab = panelTab(panel)
  const powerSections = sheetPowerSections(sheet)
  const powerSection = powerSections.find((s) => panelKey('poteri', s.kind) === panel)

  return (
    // Il pannello scorre per conto suo.
    // Capacità, Poteri e Inventario tengono fissi ricerca e filtri: dentro scorre solo la lista
    // (in Poteri anche la scelta del tipo, sopra la barra)
    <div role="tabpanel" className={`${styles.panel} ${FIXED_TABS.has(tab) ? styles.panelFixed : ''}`}>
      {tab === 'capacita' && <SkillsTab sheet={sheet} />}
      {tab === 'poteri' && powerSection && (
        <>
          {powerSections.length > 1 && (
            <div className={styles.segmented} role="group" aria-label="Tipo di potere">
              {powerSections.map((s) => (
                <button
                  key={s.kind}
                  type="button"
                  aria-pressed={s.kind === powerSection.kind}
                  className={s.kind === powerSection.kind ? styles.segmentActive : styles.segment}
                  onClick={() => onPower(s.kind)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <PowersTab key={powerSection.kind} sheet={sheet} section={powerSection} />
        </>
      )}
      {tab === 'allenamenti' && <TrainingTab sheet={sheet} />}
      {tab === 'inventario' && <InventoryTab sheet={sheet} />}
      {tab === 'diario' && <JournalTab sheet={sheet} />}
      {tab === 'domande' && <QuestionsTab sheet={sheet} />}
      {tab === 'tiri' && <DiceTab sheet={sheet} />}
    </div>
  )
})

function NavButton({ tab, active, onClick }: { tab: TabDef; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className={active ? styles.navActive : styles.navItem} onClick={onClick} aria-current={active ? 'page' : undefined}>
      <span className={styles.navIcon}>
        <tab.icon aria-hidden />
        {tab.badge !== null && <span className={styles.navBadge}>{tab.badge}</span>}
        {tab.dot && <span className={styles.navDot} aria-label="Novità" />}
      </span>
      <span className={styles.navLabel}>{tab.label}</span>
    </button>
  )
}

/**
 * Linguette principali. Quando non ci stanno tutte scorrono: il lato tagliato sfuma
 * e ha una freccia che le fa scorrere.
 */
function TabStrip({ tabs, active, onSelect }: { tabs: TabDef[]; active: TabKey; onSelect: (key: TabKey) => void }) {
  const navRef = useRef<HTMLElement>(null)
  const [overflow, setOverflow] = useState({ left: false, right: false })
  // Dove arriva lo scorrimento avviato da una freccia: durante l'animazione le frecce
  // seguono già l'arrivo (quella di un lato che si raggiunge sparisce subito al clic)
  const targetRef = useRef<number | null>(null)

  const measure = useCallback(() => {
    const nav = navRef.current
    if (!nav) return
    if (targetRef.current !== null && Math.abs(nav.scrollLeft - targetRef.current) < 1) targetRef.current = null
    const position = targetRef.current ?? nav.scrollLeft
    const left = position > 1
    const right = position + nav.clientWidth < nav.scrollWidth - 1
    setOverflow((o) => (o.left === left && o.right === right ? o : { left, right }))
  }, [])

  // Fine dello scorrimento (anche interrotto da rotella o dito): conta di nuovo la posizione vera
  const settle = useCallback(() => {
    targetRef.current = null
    measure()
  }, [measure])

  // Si rimisura quando cambia la larghezza della barra o di una linguetta (badge, caratteri caricati)
  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    for (const child of nav.children) observer.observe(child)
    return () => observer.disconnect()
  }, [measure, tabs.length])

  function scroll(direction: -1 | 1) {
    const nav = navRef.current
    if (!nav) return
    const max = nav.scrollWidth - nav.clientWidth
    const from = targetRef.current ?? nav.scrollLeft
    const target = Math.round(Math.min(max, Math.max(0, from + direction * nav.clientWidth * 0.6)))
    targetRef.current = target
    measure()
    nav.scrollTo({ left: target, behavior: 'smooth' })
  }

  const fade = [overflow.left && styles.fadeLeft, overflow.right && styles.fadeRight].filter(Boolean).join(' ')

  return (
    <div className={styles.tabsBar}>
      <nav
        ref={navRef}
        className={`${styles.tabs} ${fade}`}
        role="tablist"
        aria-label="Sezioni della scheda"
        onScroll={measure}
        onScrollEnd={settle}
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={active === t.key}
            className={active === t.key ? styles.tabActive : styles.tab}
            onClick={() => onSelect(t.key)}
          >
            <t.icon aria-hidden />
            {t.label}
            {t.badge !== null && <span className={styles.badge}>{t.badge}</span>}
            {t.dot && <NewsDot />}
          </button>
        ))}
      </nav>
      <TabArrow side="left" shown={overflow.left} onClick={() => scroll(-1)} />
      <TabArrow side="right" shown={overflow.right} onClick={() => scroll(1)} />
    </div>
  )
}

/** Freccia di un lato delle linguette: resta nella pagina e compare o sparisce in dissolvenza. */
function TabArrow({ side, shown, onClick }: { side: 'left' | 'right'; shown: boolean; onClick: () => void }) {
  const Icon = side === 'left' ? ScrollLeftIcon : ScrollRightIcon
  return (
    <button
      type="button"
      className={`${styles.tabsArrow} ${side === 'left' ? styles.tabsArrowLeft : styles.tabsArrowRight} ${shown ? styles.tabsArrowShown : ''}`}
      onClick={onClick}
      aria-label={side === 'left' ? 'Linguette precedenti' : 'Linguette successive'}
      aria-hidden={!shown}
      tabIndex={shown ? undefined : -1}
    >
      <Icon aria-hidden />
    </button>
  )
}

/** Pallino verde accanto al nome di una linguetta: lì c'è una novità. */
function NewsDot() {
  return <span className={styles.dot} aria-label="Novità" />
}
