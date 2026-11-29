-- Inventario: il tiro di un oggetto equipaggiabile può essere legato a una caratteristica
-- invece che a una capacità (prova di sola caratteristica). Vedi docs/02-database.md (character_items).

alter table public.character_items add column roll_attribute public.attribute_key;

alter table public.character_items
  add constraint character_items_roll_attribute_equippable check (roll_attribute is null or equippable),
  -- Una capacità oppure una caratteristica, mai entrambe
  add constraint character_items_skill_or_attribute check (skill_id is null or roll_attribute is null);
