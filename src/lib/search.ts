/** Testo senza maiuscole né accenti, per confrontare ricerca e voci. */
export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
