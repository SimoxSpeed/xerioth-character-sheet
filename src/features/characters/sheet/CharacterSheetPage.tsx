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
import { useParams, useSearchParams } from 'react-router'
import { journalQuery } from '../../journal/api'
import { campaignFeedQuery, characterRollsQuery } from '../../dice/api'
import { useCharacterSheet, type CharacterSheet } from '../api'
import { useIsMaster } from '../../campaigns/api'
import { useUser } from '../../auth/AuthProvider'
import { useCharacterThreads, useCharacterThreadsRealtime } from '../../threads/api'
import { useDiceRealtime } from '../../dice/api'
import { DiceRoller, FreeRoller } from '../../dice/DiceRoller'
import { Dialog } from '../../../components/Dialog'
import {
  AskIcon,
  DiceIcon,
  InventoryIcon,
  MoreIcon,
  PowersIcon,
  SkillsIcon,
  StoryIcon,
  TrainingIcon,
  type LucideIcon,
} from '../../../components/icons'
import { SheetHeader } from './SheetHeader'
import { AtHandBox, AttributesBox, EquippedBox, UnlocksBox } from './SheetSidebar'
import { SkillsTab } from './skills/SkillsTab'
import { PowersTab } from './powers/PowersTab'
import { sheetPowerSections } from './sheetHelpers'
import { InventoryTab } from './inventory/InventoryTab'
import { JournalTab } from './journal/JournalTab'
import { QuestionsTab } from './questions/QuestionsTab'
import { DiceTab } from './dice/DiceTab'
import { TrainingTab } from './training/TrainingTab'
import { CanRollContext, IsOwnerContext, RollContext, type RollRequest } from './sheetContext'
import { openEdits, useMasterEdits, useMasterEditsRealtime, type EditFilter } from '../../masterEdits/api'
import { ReasonGateProvider } from '../../masterEdits/ReasonGateProvider'
import { useMediaQuery } from '../../../lib/useMediaQuery'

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
}

/** Linguette nella barra in basso su telefono; le altre stanno in "Altro". */
const PRIMARY_MOBILE: TabKey[] = ['capacita', 'poteri', 'inventario', 'diario']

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
  const isMaster = useIsMaster(sheet.campaign_id)
  const { data: threads } = useCharacterThreads(sheet.id)
  const [rollRequest, setRollRequest] = useState<(RollRequest & { n: number }) | null>(null)
  const [moreOpen, setMoreOpen] = useState(false)

  const roll = useCallback((request: RollRequest) => setRollRequest((r) => ({ ...request, n: (r?.n ?? 0) + 1 })), [])

  const { data: edits } = useMasterEdits(sheet.id)
  // Caratteristiche dentro la linguetta Capacità (schermi stretti)
  const attributesInSkills = useMediaQuery('(max-width: 1099px)')

  const isOwner = sheet.owner_id === user.id
  // Badge: al giocatore le risposte da leggere, al Master le domande in attesa.
  const pendingQuestions = (threads ?? []).filter((t) => t.status === (isOwner ? 'answered' : 'open')).length

  // Modifiche del Master con il segno ancora presente (le vede solo il giocatore)
  const marked = (filters: EditFilter[]) => (isOwner ? openEdits(edits, filters).length : 0)
  const count = (n: number) => (n > 0 ? n : null)
  const skillMarks = marked([{ type: 'skill' }, ...(attributesInSkills ? [{ type: 'attribute' as const }] : [])])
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
    { key: 'allenamenti', label: 'Allenamenti', icon: TrainingIcon, badge: null },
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

  const mobileTabs = tabs.filter((t) => PRIMARY_MOBILE.includes(t.key))
  const otherTabs = tabs.filter((t) => !PRIMARY_MOBILE.includes(t.key))
  const otherActive = otherTabs.some((t) => t.key === tab)
  // "Altro" somma le linguette che contiene; Domande comprende già tutte le modifiche
  const otherBadge = otherTabs.reduce((n, t) => n + (t.badge ?? 0), 0)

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
                <UnlocksBox sheet={sheet} />
                <EquippedBox sheet={sheet} />
                <AtHandBox sheet={sheet} />
              </div>
            </aside>

            <section className={styles.main}>
              <nav className={styles.tabs} role="tablist" aria-label="Sezioni della scheda">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    role="tab"
                    aria-selected={tab === t.key}
                    className={tab === t.key ? styles.tabActive : styles.tab}
                    onClick={() => go(t.key)}
                  >
                    <t.icon aria-hidden />
                    {t.label}
                    {t.badge !== null && <span className={styles.badge}>{t.badge}</span>}
                  </button>
                ))}
              </nav>

              {panels.map((key) => (
                <Activity key={key} mode={key === panel ? 'visible' : 'hidden'}>
                  <SheetPanel sheet={sheet} panel={key} onPower={selectPower} />
                </Activity>
              ))}
            </section>

            {/* Schermi larghi: terza colonna con sbloccabili ed equipaggiamento */}
            <aside className={styles.aside}>
              <UnlocksBox sheet={sheet} />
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
              tab={{ key: 'tiri', label: 'Altro', icon: MoreIcon, badge: otherBadge > 0 ? otherBadge : null }}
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
                </button>
              ))}
            </div>
          </Dialog>

          <Dialog
            open={rollRequest !== null}
            onClose={() => setRollRequest(null)}
            title={rollRequest?.target?.title ?? rollRequest?.target?.label ?? 'Tiro libero'}
            subtitle={rollRequest?.target?.subtitle}
            width={440}
          >
            {rollRequest &&
              (rollRequest.target ? (
                <DiceRoller key={rollRequest.n} sheet={sheet} target={rollRequest.target} />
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
const FIXED_TABS: ReadonlySet<TabKey> = new Set(['poteri', 'inventario'])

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
    // Poteri e Inventario tengono fissi ricerca e filtri: dentro scorre solo la lista (in Poteri anche la
    // scelta del tipo, sopra la barra). Capacità solo con la colonna laterale: sotto i 1100 px in cima ci sono
    // le caratteristiche e scorre tutto
    <div
      role="tabpanel"
      className={`${styles.panel} ${FIXED_TABS.has(tab) ? styles.panelFixed : tab === 'capacita' ? styles.panelFixedWide : ''}`}
    >
      {tab === 'capacita' && (
        <>
          {/* Su schermi stretti le caratteristiche stanno in cima alle capacità */}
          <div className={styles.narrowOnly}>
            <AttributesBox sheet={sheet} />
            <UnlocksBox sheet={sheet} />
          </div>
          <SkillsTab sheet={sheet} />
        </>
      )}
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
      </span>
      <span className={styles.navLabel}>{tab.label}</span>
    </button>
  )
}
