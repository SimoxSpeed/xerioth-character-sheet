-- Inventario: oggetti "a portata di mano", raccolti in un riquadro della colonna laterale con il loro "Usa".
-- Vedi docs/02-database.md (character_items).

alter table public.character_items
  add column at_hand boolean not null default false;
