-- Ordinamento dell'Inventario, salvato col personaggio, uno per gruppo: criterio, verso ed "Equipaggiati in cima".
-- Gruppi fissi (sezioni senza categoria): character_item_sorts; categorie personalizzate: colonne in character_item_categories.
create type public.item_sort as enum ('custom', 'name', 'type', 'quantity', 'charges');

-- Sezioni: un ordinamento per personaggio e sezione; senza riga vale Personalizzato, equipaggiati insieme agli altri
create table public.character_item_sorts (
  character_id        uuid not null references public.characters (id) on delete cascade,
  section             public.item_section not null,
  item_sort_by        public.item_sort not null default 'custom',
  item_sort_direction public.sort_direction not null default 'asc',
  equipped_first      boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  primary key (character_id, section)
);

create trigger character_item_sorts_updated_at before update on public.character_item_sorts
  for each row execute function private.set_updated_at();

alter table public.character_item_sorts enable row level security;

create policy character_item_sorts_all on public.character_item_sorts
  for all to authenticated
  using (private.can_access_character(character_id))
  with check (private.can_access_character(character_id));

-- Categorie: lo stesso, sulla riga della categoria
alter table public.character_item_categories
  add column item_sort_by public.item_sort not null default 'custom',
  add column item_sort_direction public.sort_direction not null default 'asc',
  add column equipped_first boolean not null default false;

-- Modifiche del Master: l'ordinamento non è una modifica da segnalare (anche quello dell'Inventario)
create or replace function private.log_master_edit()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_user      uuid := (select auth.uid());
  v_row       jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_old       jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  v_character uuid;
  v_owner     uuid;
  v_campaign  uuid;
  v_target    public.edit_target;
  v_target_id text;
  v_label     text;
  v_action    public.edit_action := lower(tg_op)::public.edit_action;
  v_reason    text;
  v_key       text;
  v_before    jsonb;
  v_after     jsonb;
  v_existing  uuid;
begin
  if v_user is null then
    return null;
  end if;

  v_character := case when tg_table_name = 'characters' then (v_row ->> 'id')::uuid else (v_row ->> 'character_id')::uuid end;

  -- Personaggio già eliminato (cancellazione a cascata): niente da segnalare
  select c.owner_id, c.campaign_id into v_owner, v_campaign from public.characters c where c.id = v_character;
  if not found or v_owner = v_user then
    return null;
  end if;
  if not exists (
    select 1 from public.campaign_members m
    where m.campaign_id = v_campaign and m.user_id = v_user and m.role = 'master'
  ) then
    return null;
  end if;

  case tg_table_name
    when 'characters' then
      v_target := 'character'; v_target_id := null; v_label := v_row ->> 'name';
    when 'character_classes' then
      v_target := 'class'; v_target_id := v_row ->> 'id'; v_label := v_row ->> 'class_key';
    when 'character_attributes' then
      v_target := 'attribute'; v_target_id := v_row ->> 'attribute'; v_label := v_row ->> 'attribute';
    when 'character_resources' then
      v_target := 'resource'; v_target_id := v_row ->> 'resource_key'; v_label := v_row ->> 'resource_key';
    when 'character_skills' then
      v_target := 'skill'; v_target_id := v_row ->> 'id';
      v_label := coalesce(nullif(v_row ->> 'custom_name', ''), v_row ->> 'skill_key', '');
    when 'character_powers' then
      v_target := 'power'; v_target_id := v_row ->> 'id'; v_label := v_row ->> 'name';
    when 'character_items' then
      v_target := 'item'; v_target_id := v_row ->> 'id'; v_label := v_row ->> 'name';
    when 'character_item_categories' then
      v_target := 'item_category'; v_target_id := v_row ->> 'id'; v_label := v_row ->> 'name';
    when 'character_xp_entries' then
      v_target := 'xp'; v_target_id := v_row ->> 'id'; v_label := v_row ->> 'note';
  end case;

  v_reason := private.edit_reason();

  -- Caratteristiche e risorse: la prima scrittura crea la riga, ma per il giocatore è un valore cambiato
  if tg_op = 'INSERT' and v_target in ('attribute', 'resource') then
    v_action := 'update';
  end if;

  if v_action <> 'update' then
    insert into public.master_edits (character_id, target_type, target_id, target_label, action, old_value, new_value, reason, edited_by)
    values (
      v_character, v_target, v_target_id, coalesce(v_label, ''), v_action,
      null,
      case when v_target = 'xp' and v_action = 'insert' then v_row -> 'amount' end,
      v_reason, v_user
    );
    return null;
  end if;

  -- Una riga per ogni colonna cambiata
  for v_key, v_after in select * from jsonb_each(v_row) loop
    continue when v_key in ('id', 'character_id', 'created_at', 'updated_at', 'sort_order', 'search', 'skill_sort_by', 'skill_sort_direction',
                     'item_sort_by', 'item_sort_direction', 'equipped_first');
    v_before := v_old -> v_key;
    continue when v_before is not distinct from v_after;

    select e.id into v_existing
    from public.master_edits e
    where e.character_id = v_character
      and e.target_type = v_target
      and e.target_id is not distinct from v_target_id
      and e.field = v_key
      and e.action = 'update'
      and e.dismissed_at is null
    order by e.created_at desc
    limit 1;

    if found then
      update public.master_edits
      set new_value = v_after, target_label = coalesce(v_label, ''), reason = v_reason, edited_by = v_user, updated_at = now()
      where id = v_existing;
    else
      insert into public.master_edits (character_id, target_type, target_id, target_label, action, field, old_value, new_value, reason, edited_by)
      values (v_character, v_target, v_target_id, coalesce(v_label, ''), 'update', v_key, v_before, v_after, v_reason, v_user);
    end if;
  end loop;

  return null;
end;
$function$;
