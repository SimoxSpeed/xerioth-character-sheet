import { useEffect, useRef, useState } from 'react'
import { ATTRIBUTES, type AttributeKey } from '../../game/data/attributes'
import {
  attributeModifier,
  DIE_LABELS,
  FREE_DICE,
  dieSides,
  isNaturalFailure,
  powerSuccessDieNeeded,
  rerollSafeThreshold,
  resolvePowerRoll,
  rollBonus,
  rollDie,
  type DieKind,
  type PowerRollState,
} from '../../game/rules'
import { Checkbox } from '../../components/Checkbox'
import { NumberField } from '../../components/NumberField'
import { AddIcon, DiceIcon, HiddenIcon, MinusIcon, RerollIcon } from '../../components/icons'
import { attributeValues, type CharacterSheet } from '../characters/api'
import { useSaveRoll, type RollOutcome } from './api'
import { isPhysicalInvalid, parsePhysical, PhysicalDieField } from './PhysicalDieField'
import styles from './DiceRoller.module.less'

/** Cosa si sta tirando: caratteristica, capacità o potere. Si tira sempre il d20. */
export interface RollTarget {
  /** Nome del tiro nel registro ("Scassinare (Grimaldello)"). */
  label: string
  /** Titolo del pannello, se diverso da label ("Scassinare"). */
  title?: string
  /** Riga discreta sotto il titolo del pannello ("Grimaldello"). */
  subtitle?: string
  attribute: AttributeKey | null
  /** null = prova di sola caratteristica, oppure NA. */
  level: number | null
  isMaxed?: boolean
  /** Prova di sola caratteristica: il livello non c'è (e non si somma). */
  attributeOnly?: boolean
  /** Solo poteri/miracoli: riuscita fissata dal Master e "ritirare il fallimento". */
  power?: { successTarget: number | null }
}

/** Opzioni di un tiro partito fuori dal pannello: si tira appena il pannello si apre. */
export interface AutoRoll {
  hidden: boolean
  /** Valore del dado fisico come scritto ("" = tira l'app). */
  physical: string
}

type Phase =
  | { step: 'ready' }
  | { step: 'reroll'; n: number; first: number }
  | { step: 'done'; n: number; results: number[]; state: PowerRollState | null }

type Tone = 'success' | 'failure' | 'neutral'

/**
 * Tiro d20 con i dati di riferimento (caratteristica, modificatore, livello) a vista.
 * Nessun esito scritto: parlano i colori. Poteri: totale contro riuscita fissata (livello 0: solo 20), poi ritiro;
 * un 1 naturale è sempre rosso, anche per capacità e caratteristiche (che altrimenti non hanno esito).
 */
export function DiceRoller({ sheet, target, auto }: { sheet: CharacterSheet; target: RollTarget; auto?: AutoRoll }) {
  const save = useSaveRoll()
  const attributes = attributeValues(sheet)

  const [hidden, setHidden] = useState(auto?.hidden ?? false)
  const [physical, setPhysical] = useState(auto?.physical ?? '')
  // Bonus scritto a mano: bloccato da quando si tira, si svuota con "Nuovo tiro"
  const [extra, setExtra] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>({ step: 'ready' })
  const rolls = useRef(0)
  const autoDone = useRef(false)

  const attribute = target.attribute
  const level = target.level
  const isMaxed = target.isMaxed ?? false
  const successTarget = target.power?.successTarget ?? null
  const attributeValue = attribute ? attributes[attribute] : null
  const label = target.label
  // Totale = d20 + caratteristica + modificatore + livello (docs/01 §7) + bonus scritto a mano
  const sheetBonus = rollBonus(attributeValue, level)
  const manualBonus = extra ?? 0
  const bonus = sheetBonus + manualBonus
  const power = target.power ? { target: successTarget, level, isMaxed, bonus } : null
  const successDie = powerSuccessDieNeeded(successTarget, level, bonus)

  const physicalInvalid = isPhysicalInvalid(physical)

  function readValue(): number | null {
    return physical.trim() === '' ? rollDie('d20') : parsePhysical(physical)
  }

  function persist(results: number[], state: PowerRollState | null) {
    const outcome: RollOutcome | null = state === null ? null : state === 'failed' ? 'failure' : 'success'
    save.mutate({
      campaignId: sheet.campaign_id,
      characterId: sheet.id,
      label,
      die: 'd20',
      results,
      // Il totale è quello del primo d20; il ritiro dei poteri si legge al naturale
      total: (results[0] ?? 0) + bonus,
      outcome,
      hidden,
      details: {
        attribute,
        attribute_value: attributeValue,
        modifier: attributeValue === null ? null : attributeModifier(attributeValue),
        level,
        bonus: sheetBonus,
        manual_bonus: manualBonus,
        is_maxed: isMaxed,
        power: !!target.power,
        success_target: successTarget,
        state,
        auto_outcome: state !== null,
        physical: physical.trim() !== '',
      },
    })
    setPhysical('')
  }

  function onRoll() {
    const value = readValue()
    if (value === null) return
    rolls.current += 1
    const n = rolls.current
    if (power === null) {
      // Capacità e caratteristiche: nessun esito, salvo il 1 naturale (fallimento, senza ritiro)
      const state = isNaturalFailure(value) ? 'failed' : null
      setPhase({ step: 'done', n, results: [value], state })
      return persist([value], state)
    }
    const state = resolvePowerRoll(power, value)
    if (state === 'pending') {
      // Si salva solo a ritiro fatto, con entrambi i dadi
      setPhysical('')
      setPhase({ step: 'reroll', n, first: value })
      return
    }
    setPhase({ step: 'done', n, results: [value], state })
    persist([value], state)
  }

  // Tiro partito dal popup della caratteristica: una volta sola (StrictMode ripete gli effetti)
  useEffect(() => {
    if (!auto || autoDone.current) return
    autoDone.current = true
    onRoll()
  }, [])

  function onReroll(first: number, n: number) {
    const value = readValue()
    if (value === null || power === null) return
    const state = resolvePowerRoll(power, first, value)
    setPhase({ step: 'done', n, results: [first, value], state })
    persist([first, value], state)
  }

  // Il pulsante principale (e Invio nel campo del dado fisico)
  function roll() {
    if (phase.step === 'reroll') onReroll(phase.first, phase.n)
    else onRoll()
  }

  const first = phase.step === 'reroll' ? phase.first : phase.step === 'done' ? phase.results[0] : undefined
  const second = phase.step === 'done' ? phase.results[1] : undefined
  const state = phase.step === 'done' ? phase.state : null
  // Il primo dado è rosso se ha chiesto il ritiro o ha fallito; il secondo dice l'esito vero
  const firstTone: Tone =
    phase.step === 'reroll' || second !== undefined || state === 'failed' ? 'failure' : state === 'success' ? 'success' : 'neutral'
  const secondTone: Tone = state === 'saved' ? 'success' : 'failure'

  return (
    <div className={styles.roller}>
      <dl className={styles.facts}>
        {!target.attributeOnly && <Fact label="Livello" value={level ?? 'NA'} extra={isMaxed ? 'MAX' : undefined} />}
        {attribute && <Fact label={ATTRIBUTES[attribute].label} value={attributeValue ?? '—'} />}
        {attributeValue !== null && <Fact label="Mod." value={`+${attributeModifier(attributeValue)}`} />}
        <div>
          <dt>Bonus</dt>
          <dd>
            <NumberField
              className={styles.bonus}
              value={extra}
              onCommit={setExtra}
              label="Bonus"
              nullable
              placeholder="0"
              disabled={phase.step !== 'ready'}
            />
          </dd>
        </div>
        {target.power && <SuccessFact die={successDie} total={successTarget} />}
      </dl>

      {first !== undefined && phase.step !== 'ready' && (
        <div className={styles.result} aria-live="polite">
          {/* Stessa chiave tra "ritiro" e "fatto": il primo dado non ritira, sale per fare spazio */}
          <RollStage key={`first-${phase.n}`} value={first} total={first + bonus} tone={firstTone} hidden={hidden} />
          {second !== undefined && (
            <div className={styles.secondStage}>
              <div>
                <RollStage
                  key={`second-${phase.n}`}
                  value={second}
                  total={rerollSafeThreshold(level, isMaxed)}
                  totalLabel="Limite"
                  tone={secondTone}
                  hidden={hidden}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {phase.step === 'done' ? (
        <button
          type="button"
          className={`btn btn--ghost ${styles.againButton}`}
          onClick={() => {
            setExtra(null)
            setPhase({ step: 'ready' })
          }}
        >
          <DiceIcon aria-hidden /> Nuovo tiro
        </button>
      ) : (
        <>
          <button
            type="button"
            className={`btn btn--primary ${styles.rollButton}`}
            disabled={physicalInvalid}
            onClick={roll}
          >
            {phase.step === 'reroll' ? <RerollIcon aria-hidden /> : <DiceIcon aria-hidden />}
            {phase.step === 'reroll' ? 'Ritira il fallimento!' : physical.trim() ? 'Registra' : 'Tira il d20'}
          </button>

          <div className={styles.options}>
            <label className={styles.inline}>
              Dado fisico
              <PhysicalDieField value={physical} onChange={setPhysical} onSubmit={roll} />
            </label>
            {phase.step === 'ready' && (
              <Checkbox className={styles.inline} checked={hidden} onChange={setHidden}>
                <HiddenIcon aria-hidden /> Nascosto
              </Checkbox>
            )}
          </div>
        </>
      )}

      {save.error && <p className="error-box">{save.error.message}</p>}
    </div>
  )
}

/** Faccia del d20: i numeri "rotolano" per un attimo, poi si fermano sul risultato. */
function D20({
  value,
  tone,
  sides = 20,
  animate = true,
  rollTicks = 10,
  small = false,
  hidden = false,
  onSettled,
}: {
  value: number
  tone: Tone
  /** Tiro nascosto: icona sopra il dado, a dado fermo. */
  hidden?: boolean
  /** Valori che "rotolano" durante l'animazione (1…sides). */
  sides?: number
  /** false = già fermo sul risultato, senza rotolare. */
  animate?: boolean
  /** Quanti scatti prima di fermarsi (più dadi: si fermano uno dopo l'altro). */
  rollTicks?: number
  /** Dado piccolo, per i tiri di più dadi. */
  small?: boolean
  /** Chiamata quando il dado si ferma. */
  onSettled?: () => void
}) {
  const [shown, setShown] = useState(() => (animate ? 1 + Math.floor(Math.random() * sides) : value))
  const [rolling, setRolling] = useState(animate)
  const settledRef = useRef(onSettled)
  settledRef.current = onSettled

  useEffect(() => {
    if (!animate) {
      setShown(value)
      setRolling(false)
      settledRef.current?.()
      return
    }
    setRolling(true)
    let ticks = 0
    const timer = window.setInterval(() => {
      ticks += 1
      if (ticks >= rollTicks) {
        window.clearInterval(timer)
        setShown(value)
        setRolling(false)
        settledRef.current?.()
      } else {
        setShown(1 + Math.floor(Math.random() * sides))
      }
    }, 45)
    return () => window.clearInterval(timer)
  }, [value, sides, animate, rollTicks])

  const toneClass = rolling
    ? styles.dieRolling
    : tone === 'success'
      ? styles.dieSuccess
      : tone === 'failure'
        ? styles.dieFailure
        : styles.dieNeutral
  const special = rolling || sides !== 20 ? '' : value === 20 ? styles.crit : value === 1 ? styles.fumble : ''

  return (
    <div
      className={`${styles.die} ${small ? styles.dieSmall : ''} ${toneClass} ${special}`}
      role="img"
      aria-label={rolling ? 'Tiro in corso' : `Risultato ${value}${hidden ? ', nascosto' : ''}`}
    >
      {/* Tiro nascosto: l'icona compare sopra il dado quando si ferma */}
      {hidden && !rolling && <HiddenIcon aria-hidden className={styles.dieHidden} />}
      <svg viewBox="0 0 100 100" aria-hidden className={styles.dieShape}>
        <polygon points="50,3 93,27 93,73 50,97 7,73 7,27" />
        <polygon points="50,22 76,66 24,66" className={styles.dieFacet} />
        <path d="M50 3 L50 22 M93 27 L76 66 M7 27 L24 66 M93 73 L76 66 M7 73 L24 66 M50 97 L50 66" className={styles.dieEdge} />
      </svg>
      <span className={styles.dieValue}>{shown}</span>
    </div>
  )
}

function Fact({ label, value, extra }: { label: string; value: string | number; extra?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value}
        {extra && <span className={styles.extra}>{extra}</span>}
      </dd>
    </div>
  )
}

/** Riuscita: il d20 da fare adesso e il totale da fare ("—" finché il Master non la fissa). */
function SuccessFact({ die, total }: { die: number | null; total: number | null }) {
  return (
    <div className={styles.success}>
      <dt>Riuscita</dt>
      <dd className={styles.successValues}>
        <span className={die === null ? styles.muted : undefined}>
          {die ?? '—'}
          <small>dado</small>
        </span>
        <span className={total === null ? styles.muted : undefined}>
          {total ?? '—'}
          <small>totale</small>
        </span>
      </dd>
    </div>
  )
}

/** Quanto resta visibile al centro il dado fermo, prima di spostarsi. */
const DIE_PAUSE_MS = 500

/**
 * Dado e totale: il d20 rotola al centro, resta fermo 0,5 s, poi scivola a sinistra e a destra
 * compare il totale (conta dal valore del dado fino al risultato).
 */
function RollStage({
  value,
  total,
  tone,
  totalLabel = 'Totale',
  sides = 20,
  hidden = false,
}: {
  value: number
  total: number
  tone: Tone
  hidden?: boolean
  /** Facce del dado (tiro libero). */
  sides?: number
  /** Etichetta del numero a destra (il ritiro mostra il limite, 2 × livello). */
  totalLabel?: string
}) {
  const [landed, setLanded] = useState(false)
  const [settled, setSettled] = useState(false)

  // Il dado fermo resta al centro per un attimo, poi scivola a sinistra
  useEffect(() => {
    if (!landed) return
    const timer = window.setTimeout(() => setSettled(true), DIE_PAUSE_MS)
    return () => window.clearTimeout(timer)
  }, [landed])

  const toneClass = tone === 'success' ? styles.totalSuccess : tone === 'failure' ? styles.totalFailure : ''
  const isTotal = totalLabel === 'Totale'

  return (
    <div className={`${styles.stage} ${settled ? styles.stageSettled : ''}`}>
      <div className={styles.stageDie}>
        <D20 value={value} tone={tone} sides={sides} hidden={hidden} onSettled={() => setLanded(true)} />
      </div>
      <div className={`${styles.total} ${toneClass}`} aria-hidden={!settled}>
        <small>{totalLabel}</small>
        <CountUp from={isTotal ? value : total} to={total} run={settled} />
      </div>
    </div>
  )
}

/** Numero che sale fino al valore finale (breve, con frenata). */
function CountUp({ from, to, run }: { from: number; to: number; run: boolean }) {
  const [n, setN] = useState(from)

  useEffect(() => {
    if (!run) return
    if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(to)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 550)
      setN(Math.round(from + (to - from) * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [from, to, run])

  return <b>{n}</b>
}

/**
 * Più dadi: si tirano davvero tutti, ognuno rotola e si ferma uno dopo l'altro;
 * quando sono fermi tutti compare il totale, che sale fino alla somma.
 */
function MultiRoll({
  results,
  sides,
  bonus = 0,
  hidden = false,
}: {
  results: number[]
  sides: number
  /** Bonus scritto a mano, nel totale. */
  bonus?: number
  hidden?: boolean
}) {
  const [settled, setSettled] = useState(0)
  const done = settled >= results.length
  const total = results.reduce((a, b) => a + b, 0) + bonus

  return (
    <div className={styles.multi}>
      <div className={styles.multiDice}>
        {/* Tiro nascosto: una sola icona sopra la fila, a dadi fermi */}
        {hidden && done && <HiddenIcon aria-label="Nascosto" className={styles.dieHidden} />}
        {results.map((value, i) => (
          <D20
            key={i}
            value={value}
            tone="neutral"
            sides={sides}
            small
            rollTicks={8 + i * 2}
            onSettled={() => setSettled((n) => n + 1)}
          />
        ))}
      </div>
      <div className={`${styles.multiTotal} ${done ? styles.multiTotalShown : ''}`} aria-hidden={!done}>
        <small>Totale</small>
        <CountUp from={0} to={total} run={done} />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

/**
 * Tiro libero: qualsiasi dado classico, anche più d'uno (3d6).
 * Non è legato alla scheda: niente caratteristica, niente dado fisico, niente esito.
 */
export function FreeRoller({ sheet }: { sheet: CharacterSheet }) {
  const save = useSaveRoll()
  const [die, setDie] = useState<DieKind>('d20')
  const [count, setCount] = useState(1)
  const [hidden, setHidden] = useState(false)
  // Bonus scritto a mano: si svuota a ogni tiro
  const [extra, setExtra] = useState<number | null>(null)
  const [last, setLast] = useState<{ die: DieKind; results: number[]; bonus: number; hidden: boolean; n: number } | null>(null)

  const name = `${count > 1 ? count : ''}${DIE_LABELS[die]}`

  function roll() {
    const results = Array.from({ length: count }, () => rollDie(die))
    const bonus = extra ?? 0
    setLast((l) => ({ die, results, bonus, hidden, n: (l?.n ?? 0) + 1 }))
    setExtra(null)
    save.mutate({
      campaignId: sheet.campaign_id,
      characterId: sheet.id,
      label: name,
      die,
      results,
      total: results.reduce((a, b) => a + b, 0) + bonus,
      outcome: null,
      hidden,
      details: { manual_bonus: bonus },
    })
  }

  return (
    <div className={styles.roller}>
      <div className={styles.dicePicker} role="group" aria-label="Dado">
        {FREE_DICE.map((d) => (
          <button
            key={d}
            type="button"
            className={d === die ? styles.dieChipOn : styles.dieChip}
            aria-pressed={d === die}
            onClick={() => setDie(d)}
          >
            {DIE_LABELS[d]}
          </button>
        ))}
      </div>

      {last && (
        // Tiro nascosto: spazio sopra i dadi per l'icona (sotto ci sono i pulsanti dei dadi)
        <div className={`${styles.result} ${last.hidden ? styles.resultHidden : ''}`} aria-live="polite">
          {/* Un dado senza bonus: solo il dado; col bonus anche il totale, come nel pannello del tiro */}
          {last.results.length > 1 ? (
            <MultiRoll key={last.n} results={last.results} sides={dieSides(last.die)} bonus={last.bonus} hidden={last.hidden} />
          ) : last.bonus !== 0 ? (
            <RollStage
              key={last.n}
              value={last.results[0]!}
              total={last.results[0]! + last.bonus}
              tone="neutral"
              sides={dieSides(last.die)}
              hidden={last.hidden}
            />
          ) : (
            <D20 key={last.n} value={last.results[0]!} tone="neutral" sides={dieSides(last.die)} hidden={last.hidden} />
          )}
        </div>
      )}

      <div className={styles.freeActions}>
        <span className={styles.count} role="group" aria-label="Quanti dadi">
          <button type="button" aria-label="Un dado in meno" disabled={count <= 1} onClick={() => setCount((c) => c - 1)}>
            <MinusIcon aria-hidden />
          </button>
          <b>{count}</b>
          <button type="button" aria-label="Un dado in più" disabled={count >= 20} onClick={() => setCount((c) => c + 1)}>
            <AddIcon aria-hidden />
          </button>
        </span>
        <button type="button" className={`btn btn--primary ${styles.rollButton}`} onClick={roll}>
          <DiceIcon aria-hidden /> Tira {name}
        </button>
      </div>

      <div className={styles.options}>
        <Checkbox className={styles.inline} checked={hidden} onChange={setHidden}>
          <HiddenIcon aria-hidden /> Nascosto
        </Checkbox>
        <span className={styles.inline}>
          Bonus
          <NumberField className={styles.bonus} value={extra} onCommit={setExtra} label="Bonus" nullable placeholder="0" />
        </span>
      </div>

      {save.error && <p className="error-box">{save.error.message}</p>}
    </div>
  )
}
