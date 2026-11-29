-- Inventario: tipo e categoria separati. Il tipo è sempre uno dei predefiniti; la categoria è
-- un gruppo fisso (section) oppure una categoria personalizzata (category_id), mai entrambi.
-- Qualsiasi tipo in qualsiasi categoria. Vedi docs/02-database.md (character_items).

alter table public.character_items
  drop constraint character_items_type_or_category,
  drop constraint character_items_section_with_type,
  drop constraint character_items_type_section;

-- Gli oggetti delle categorie personalizzate (oggi senza tipo) diventano "Oggetto",
-- con l'icona della loro categoria come icona personalizzata, così non cambiano aspetto
update public.character_items i
set item_type = 'oggetto', icon = coalesce(i.icon, k.icon)
from public.character_item_categories k
where k.id = i.category_id and i.item_type is null;

alter table public.character_items
  alter column item_type set not null,
  add constraint character_items_item_type check (item_type in (
    'armatura', 'scudo', 'spada', 'arco', 'anello', 'bracciale', 'oggetto_magico',
    'pozione', 'consumabile', 'libro', 'mappa', 'lettera', 'oggetto'
  )),
  add constraint character_items_section_or_category check ((section is null) <> (category_id is null));
