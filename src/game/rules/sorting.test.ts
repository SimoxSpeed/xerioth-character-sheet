import { describe, expect, it } from 'vitest'
import { compareSheetCells, sortLikeSheets } from '.'

// Costi dei Miracoli di Omnia, come sono nella scheda
const COSTS = ['ND', '20', '15', '100 / ora', '', '150', 'Tarooth', '6', '0', 'Istant.']

describe('sortLikeSheets (come Google Fogli)', () => {
  it('A → Z: numeri crescenti, poi testi alfabetici, vuoti in fondo', () => {
    expect(sortLikeSheets(COSTS, (c) => c)).toEqual(['0', '6', '15', '20', '150', '100 / ora', 'Istant.', 'ND', 'Tarooth', ''])
  })

  it('Z → A: testi dalla Z alla A, poi numeri decrescenti, vuoti in fondo', () => {
    expect(sortLikeSheets(COSTS, (c) => c, 'desc')).toEqual(['Tarooth', 'ND', 'Istant.', '100 / ora', '150', '20', '15', '6', '0', ''])
  })

  it('numeri veri, null in fondo in entrambi i versi', () => {
    expect(sortLikeSheets([3, null, 0, 12], (n) => n)).toEqual([0, 3, 12, null])
    expect(sortLikeSheets([3, null, 0, 12], (n) => n, 'desc')).toEqual([12, 3, 0, null])
  })

  it('testo senza maiuscole né accenti; i numeri scritti come testo restano testo se c\'è altro', () => {
    expect(compareSheetCells('fulmine', 'Fulmine')).toBe(0)
    expect(compareSheetCells('È', 'e')).toBe(0)
    expect(compareSheetCells('1,5', '2')).toBeLessThan(0)
    expect(compareSheetCells('9 m', '10 m')).toBeGreaterThan(0)
  })

  it('a parità resta l\'ordine di partenza', () => {
    const rows = [
      { id: 'a', cost: '20' },
      { id: 'b', cost: '15' },
      { id: 'c', cost: '20' },
    ]
    expect(sortLikeSheets(rows, (r) => r.cost).map((r) => r.id)).toEqual(['b', 'a', 'c'])
    expect(sortLikeSheets(rows, (r) => r.cost, 'desc').map((r) => r.id)).toEqual(['a', 'c', 'b'])
  })
})
