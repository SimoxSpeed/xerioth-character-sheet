-- Inventario: note del giocatore sull'oggetto, mostrate nel dettaglio sotto la descrizione.
-- Vedi docs/02-database.md (character_items).

alter table public.character_items
  add column notes text not null default '';
