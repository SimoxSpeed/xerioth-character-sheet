import { describe, expect, it } from 'vitest'
import { forcedSuccessDie, isNaturalFailure, powerSuccessDieNeeded, powerSuccessTarget, rerollSafeThreshold, resolvePowerRoll, rollBonus } from './dice'

// Ruba tempo di Omnia: liv. 4, riuscita fissata 30 (dado 6 con Intelligenza 20).
const rubaTempo = { target: 30, level: 4, isMaxed: false }

describe('tiro di un potere', () => {
  it('riesce se il totale raggiunge la riuscita fissata', () => {
    // Oggi Intelligenza 23 (mod +4), liv. 4 → bonus 31: riesce già con 2
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 31 }, 2)).toBe('success')
    // Con bonus 24 serve un d20 ≥ 6
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 24 }, 6)).toBe('success')
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 24 }, 5)).toBe('pending')
  })

  it('ritiro ≤ 2 × livello riesce, oltre fallisce davvero', () => {
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 24 }, 3, 8)).toBe('saved')
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 24 }, 3, 9)).toBe('failed')
    expect(rerollSafeThreshold(4, false)).toBe(8)
  })

  it('al massimo si salva fino a 19, un 20 al ritiro fallisce sempre', () => {
    expect(resolvePowerRoll({ ...rubaTempo, isMaxed: true }, 1, 19)).toBe('saved')
    expect(resolvePowerRoll({ ...rubaTempo, isMaxed: true }, 1, 20)).toBe('failed')
  })

  it('un 1 naturale fallisce qualunque sia il totale, e si ritira', () => {
    // Bonus 31: il totale 32 raggiungerebbe la riuscita 30
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 31 }, 1)).toBe('pending')
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 31 }, 1, 8)).toBe('saved')
    expect(resolvePowerRoll({ ...rubaTempo, bonus: 31 }, 1, 9)).toBe('failed')
  })

  it('riuscita non fissata: nessun esito, salvo il 1 naturale', () => {
    expect(resolvePowerRoll({ ...rubaTempo, target: null, bonus: 24 }, 15)).toBeNull()
    expect(resolvePowerRoll({ ...rubaTempo, target: null, bonus: 24 }, 1)).toBe('pending')
  })

  it('livello 0: riesce solo con 20 naturale, altrimenti fallisce senza ritiro', () => {
    // Corrosione fissata a 43: con Intelligenza 23 (bonus 27) il totale basterebbe già con 16
    const corrosione = { target: 43, level: 0, isMaxed: false, bonus: rollBonus(23, 0) }
    expect(resolvePowerRoll(corrosione, 20)).toBe('success')
    expect(resolvePowerRoll(corrosione, 19)).toBe('failed')
    expect(resolvePowerRoll(corrosione, 1)).toBe('failed')
    expect(resolvePowerRoll({ ...corrosione, target: null }, 20)).toBe('success')
  })
})

describe('1 naturale', () => {
  it('solo il 1 è un fallimento naturale', () => {
    expect(isNaturalFailure(1)).toBe(true)
    expect(isNaturalFailure(2)).toBe(false)
    expect(isNaturalFailure(20)).toBe(false)
  })
})

describe('riuscita fissata dal Master', () => {
  it('riuscita = dado + caratteristica + modificatore + livello del momento (foglio "Dadi riuscita")', () => {
    // Corrosione: liv. 0, Intelligenza 20 (mod +3), dado 20 → 43
    expect(powerSuccessTarget(20, rollBonus(20, 0))).toBe(43)
    // Distruggere non morto minore: liv. 1, dado 8 → 32
    expect(powerSuccessTarget(8, rollBonus(20, 1))).toBe(32)
  })

  it('a livello 0 il dado è sempre 20; altrimenti lo sceglie il Master', () => {
    expect(forcedSuccessDie(0)).toBe(20)
    expect(forcedSuccessDie(1)).toBeNull()
    expect(forcedSuccessDie(null)).toBeNull()
  })

  it('dado da fare: riuscita meno il bonus attuale', () => {
    // Corrosione fissata a 43 a liv. 0: a liv. 0 serve il 20; salita a liv. 2 (bonus 25) basta un 18
    expect(powerSuccessDieNeeded(43, 0, rollBonus(20, 0))).toBe(20)
    expect(powerSuccessDieNeeded(43, 2, rollBonus(20, 2))).toBe(18)
    // Distruggere non morto minore fissato a 32: con Intelligenza 23 (bonus 28) basta un 4
    expect(powerSuccessDieNeeded(32, 1, rollBonus(23, 1))).toBe(4)
  })

  it('dado da fare: mai sotto 2, a livello 0 sempre 20, senza riuscita nessuno', () => {
    expect(powerSuccessDieNeeded(20, 5, rollBonus(20, 5))).toBe(2)
    expect(powerSuccessDieNeeded(null, 0, rollBonus(20, 0))).toBe(20)
    expect(powerSuccessDieNeeded(null, 3, rollBonus(20, 3))).toBeNull()
  })

  it('alzando la caratteristica dopo, il potere riesce più facilmente', () => {
    // Distruggere non morto minore fissato a 32 con Intelligenza 20: con 23 (bonus 28) basta un 4
    expect(resolvePowerRoll({ target: 32, level: 1, isMaxed: false, bonus: rollBonus(23, 1) }, 4)).toBe('success')
    expect(resolvePowerRoll({ target: 32, level: 1, isMaxed: false, bonus: rollBonus(23, 1) }, 3)).toBe('pending')
  })
})

describe('totale del tiro', () => {
  it('capacità e poteri: caratteristica + modificatore + livello (+ d20)', () => {
    // Abilità 15 (mod +1), Spada liv. 1
    expect(rollBonus(15, 1)).toBe(17)
    // Intelligenza 23 (mod +4), liv. 9
    expect(rollBonus(23, 9)).toBe(36)
  })

  it('caratteristica: niente livello; NA vale 0', () => {
    expect(rollBonus(13, null)).toBe(14)
    expect(rollBonus(null, 4)).toBe(4)
  })
})
