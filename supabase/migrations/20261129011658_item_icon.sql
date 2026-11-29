-- Inventario: icona personalizzata dell'oggetto (null = icona del tipo o della categoria).
-- Vedi docs/02-database.md (character_items).

alter table public.character_items
  add column icon text check (icon is null or length(icon) > 0);
