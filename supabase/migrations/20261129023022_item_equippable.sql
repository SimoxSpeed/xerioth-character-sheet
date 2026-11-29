-- Inventario: cosa fa un oggetto non dipende più dalla categoria. Equipaggiabile è un campo
-- dell'oggetto (obbligatorio, precompilato dall'app da tipo e categoria); Usa viene dal tipo
-- (Pozione, Consumabile) o dalle cariche. Vedi docs/02-database.md (character_items).

alter table public.character_items add column equippable boolean;

-- Dati esistenti: equipaggiabile dove oggi si equipaggia (Equipaggiamento o categoria con Equipaggia)
update public.character_items i
set equippable = coalesce(i.section = 'equipment', false)
  or coalesce((select k.behavior = 'equip' from public.character_item_categories k where k.id = i.category_id), false);

alter table public.character_items
  alter column equippable set not null,
  add constraint character_items_equipped_equippable check (not equipped or equippable);

-- Il vincolo vecchio legava "In uso" alla categoria
alter table public.character_items drop constraint character_items_equipped_section;
