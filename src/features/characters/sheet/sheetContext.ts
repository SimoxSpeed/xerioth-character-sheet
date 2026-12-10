// Contesti della scheda (fuori dai componenti per l'HMR): tiri.
// La scheda è sempre modificabile, come una scheda di carta con la matita in mano.
import { createContext, useContext, type KeyboardEvent, type MouseEvent } from 'react'
import type { AutoRoll, RollTarget } from '../../dice/DiceRoller'

export interface RollRequest {
  /** undefined = tiro libero. */
  target?: RollTarget
  /** Tiro già fatto da fuori (popup della caratteristica): il pannello si apre col dado che rotola. */
  auto?: AutoRoll
  /** Il pannello mostra la freccia "indietro", che lo chiude e chiama questa funzione. */
  onBack?: () => void
}

export const RollContext = createContext<(request: RollRequest) => void>(() => {})

export function useRoll() {
  return useContext(RollContext)
}

/** true se chi guarda è il proprietario della scheda (vede i segni delle modifiche del Master). */
export const IsOwnerContext = createContext(true)

export function useIsOwner() {
  return useContext(IsOwnerContext)
}

/** false sulla scheda di un altro (il Master non tira per i giocatori). */
export const CanRollContext = createContext(true)

export function useCanRoll() {
  return useContext(CanRollContext)
}

/**
 * Comandi di un elemento "tirabile" senza dettaglio (le caratteristiche):
 * clic, Invio o Spazio = pannello del tiro, senza tirare.
 */
export function useRollTrigger(target: RollTarget | null) {
  const roll = useRoll()
  const canRoll = useCanRoll()

  if (!target || !canRoll) return {}

  return {
    onClick: (event: MouseEvent) => {
      event.stopPropagation()
      roll({ target })
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.target !== event.currentTarget) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        roll({ target })
      }
    },
  }
}
