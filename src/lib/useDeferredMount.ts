import { useDeferredValue } from 'react'

/**
 * false al primo disegno, poi true in un secondo passaggio a bassa priorità.
 * Per mostrare subito le parti leggere (barra, filtri) e dopo la lista pesante.
 */
export function useDeferredMount(): boolean {
  return useDeferredValue(true, false)
}
