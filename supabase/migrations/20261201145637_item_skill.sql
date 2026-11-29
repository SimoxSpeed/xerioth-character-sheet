-- Inventario: un oggetto equipaggiabile può essere legato a una capacità del personaggio
-- (doppio clic sulla riga = pannello del tiro di quella capacità). Vedi docs/02-database.md (character_items).

-- Serve alla chiave esterna composta: la capacità deve essere dello stesso personaggio
alter table public.character_skills
  add constraint character_skills_character_id_id_key unique (character_id, id);

alter table public.character_items add column skill_id uuid;

alter table public.character_items
  -- Capacità tolta al personaggio: l'oggetto resta, senza tiro (si azzera solo skill_id)
  add constraint character_items_skill_fkey foreign key (character_id, skill_id)
    references public.character_skills (character_id, id) on delete set null (skill_id),
  add constraint character_items_skill_equippable check (skill_id is null or equippable);

create index character_items_skill_idx on public.character_items (character_id, skill_id);
