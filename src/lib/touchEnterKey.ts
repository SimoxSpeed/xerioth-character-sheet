/**
 * Invio con la tastiera del telefono (dispositivi a tocco).
 * - Campo di un modulo seguito da un altro campo di testo: Invio passa a quello (tasto "Avanti").
 * - Altrimenti (campi della scheda, ultimo campo di un modulo): Invio fa ciò che fa già
 *   (conferma il numero, salva il modulo…) e poi il campo perde il focus, così la tastiera si chiude (tasto "Fatto").
 * Sul computer Invio resta com'è.
 */

const TEXT_TYPES = new Set(['text', 'search', 'email', 'password', 'number', 'tel', 'url'])

function isTextInput(el: EventTarget | null): el is HTMLInputElement {
  return el instanceof HTMLInputElement && TEXT_TYPES.has(el.type)
}

function isTypable(el: Element): el is HTMLInputElement | HTMLTextAreaElement {
  return (
    (isTextInput(el) || el instanceof HTMLTextAreaElement) &&
    !el.disabled &&
    !el.readOnly &&
    el.getClientRects().length > 0
  )
}

/** Campo di testo che segue `input` nello stesso modulo, se c'è. */
function nextField(input: HTMLInputElement): HTMLInputElement | HTMLTextAreaElement | null {
  const form = input.form
  if (!form) return null
  const fields = Array.from(form.elements)
  const index = fields.indexOf(input)
  return fields.slice(index + 1).find(isTypable) ?? null
}

export function installTouchEnterKey() {
  const touch = window.matchMedia('(pointer: coarse)')

  // L'etichetta del tasto Invio, scelta quando il campo prende il focus (se il campo non ne ha già una)
  document.addEventListener('focusin', (event) => {
    const input = event.target
    if (!touch.matches || !isTextInput(input) || input.hasAttribute('enterkeyhint')) return
    input.enterKeyHint = nextField(input) ? 'next' : 'done'
  })

  // In bolla sul documento: i gestori dei componenti (React) hanno già fatto la loro parte
  document.addEventListener('keydown', (event) => {
    const input = event.target
    if (!touch.matches || event.key !== 'Enter' || event.isComposing || !isTextInput(input)) return
    const next = nextField(input)
    if (next) {
      event.preventDefault()
      next.focus()
      return
    }
    // Dopo l'azione predefinita (l'invio del modulo parte dopo il keydown)
    setTimeout(() => {
      if (document.activeElement === input) input.blur()
    })
  })
}
