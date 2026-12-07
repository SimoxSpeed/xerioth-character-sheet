/** Verso di un ordinamento: crescente o decrescente (come l'enum sort_direction del DB). */
export type SortDirection = 'asc' | 'desc'

/** Valore di una "cella" da ordinare: testo come lo si vede, numero, o vuoto (null / stringa vuota). */
export type SheetCell = string | number | null

// Come Google Fogli: testo senza distinzione tra maiuscole e minuscole né accenti, "10" prima di "9" se sono testo
const collator = new Intl.Collator('it', { sensitivity: 'base' })
const NUMBER = /^[+-]?\d+(?:[.,]\d+)?$/

type Parsed = { kind: 'number'; value: number } | { kind: 'text'; value: string } | { kind: 'blank' }

function parse(cell: SheetCell): Parsed {
  if (cell === null) return { kind: 'blank' }
  if (typeof cell === 'number') return { kind: 'number', value: cell }
  const text = cell.trim()
  if (text === '') return { kind: 'blank' }
  // Un testo che è solo un numero ("15", "1,5") vale come numero; "100 / ora" resta testo
  if (NUMBER.test(text)) return { kind: 'number', value: Number(text.replace(',', '.')) }
  return { kind: 'text', value: text }
}

/**
 * Confronto come "Ordina A → Z" di Google Fogli: prima i numeri (crescenti), poi i testi (alfabetici).
 * Al contrario (Z → A) tutto si inverte: testi dalla Z alla A, poi numeri decrescenti.
 * Le celle vuote vanno in fondo in entrambi i versi.
 */
export function compareSheetCells(a: SheetCell, b: SheetCell, direction: SortDirection = 'asc'): number {
  const x = parse(a)
  const y = parse(b)
  if (x.kind === 'blank' || y.kind === 'blank') return Number(x.kind === 'blank') - Number(y.kind === 'blank')
  let result: number
  if (x.kind === 'number' && y.kind === 'number') result = x.value - y.value
  else if (x.kind === 'text' && y.kind === 'text') result = collator.compare(x.value, y.value)
  else result = x.kind === 'number' ? -1 : 1
  return direction === 'desc' ? -result : result
}

/** Ordina come Google Fogli secondo la cella di ogni riga; a parità resta l'ordine di partenza. */
export function sortLikeSheets<T>(rows: readonly T[], cell: (row: T) => SheetCell, direction: SortDirection = 'asc'): T[] {
  return rows
    .map((row) => ({ row, value: cell(row) }))
    .sort((a, b) => compareSheetCells(a.value, b.value, direction))
    .map(({ row }) => row)
}
