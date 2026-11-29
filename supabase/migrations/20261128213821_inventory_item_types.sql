-- Inventario: tipo dell'oggetto (icona e gruppo), gruppi Equipaggiamento / Consumabili / Varie
-- e categorie personalizzate per personaggio. Vedi docs/02-database.md (character_items).
-- Le colonne vecchie category e slot sono già state tolte (drop_item_category_slot).

create type public.item_section as enum ('equipment', 'consumable', 'misc');
create type public.item_behavior as enum ('equip', 'consume', 'none');
alter type public.edit_target add value 'item_category' before 'xp';

-- -----------------------------------------------------------------------------
-- Categorie personalizzate
-- -----------------------------------------------------------------------------
create table public.character_item_categories (
  id           uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  name         text not null check (length(trim(name)) > 0),
  icon         text not null check (length(icon) > 0),
  behavior     public.item_behavior not null default 'none',
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- Destinazione della chiave esterna composta di character_items (categoria dello stesso personaggio)
  constraint character_item_categories_character_id_id_key unique (character_id, id)
);

create unique index character_item_categories_name_idx on public.character_item_categories (character_id, lower(trim(name)));

create trigger character_item_categories_updated_at before update on public.character_item_categories
  for each row execute function private.set_updated_at();

alter table public.character_item_categories enable row level security;

create policy "character_item_categories_all" on public.character_item_categories for all to authenticated
  using (private.can_access_character(character_id)) with check (private.can_access_character(character_id));

-- -----------------------------------------------------------------------------
-- Oggetti: tipo, categoria, gruppo
-- -----------------------------------------------------------------------------
alter table public.character_items
  add column item_type   text,
  add column category_id uuid,
  add column section     public.item_section,
  add constraint character_items_category_fkey foreign key (character_id, category_id)
    references public.character_item_categories (character_id, id) on delete cascade;

create index character_items_category_id_idx on public.character_items (category_id);

-- -----------------------------------------------------------------------------
-- Dati: gli oggetti esistenti (tutti di Omnia Tenem), scelti uno per uno
-- -----------------------------------------------------------------------------
insert into public.character_item_categories (character_id, name, icon, behavior, sort_order)
select c.character_id, v.name, v.icon, v.behavior::public.item_behavior, v.sort_order
from (select character_id from public.character_items where id = '02685c1b-2cde-4c0f-8005-38609b265fb2') c,
  (values
    ('Cavalcature', 'ChessKnight', 'none', 1),
    ('Rune', 'Sparkle', 'consume', 2)
  ) as v (name, icon, behavior, sort_order);

update public.character_items i
set item_type = v.item_type, section = v.section::public.item_section
from (values
  ('02685c1b-2cde-4c0f-8005-38609b265fb2'::uuid, 'arco', 'equipment'),
  ('95a2a6c7-e6ee-4a07-8a78-52bb3c25e543'::uuid, 'pozione', 'consumable'),
  ('42b69c8e-a43d-44c2-823d-5d25deae716f'::uuid, 'pozione', 'consumable'),
  ('9d4746c4-976b-4e19-a18a-a332a4b704f7'::uuid, 'spada', 'equipment'),
  ('8e638c52-0d30-4938-8d13-0a3c760c9167'::uuid, 'arco', 'equipment'),
  ('0d3c4b82-1cfc-4047-bd7c-fe8c240f84d2'::uuid, 'pozione', 'consumable'),
  ('3bdf7ce7-040e-456b-99b9-fe3bdaea4e0e'::uuid, 'pozione', 'consumable'),
  ('b1e16801-a6ff-4f81-b3f2-73103702702f'::uuid, 'armatura', 'equipment'),
  ('f0c62999-503a-4b30-ae41-9343e79b238a'::uuid, 'armatura', 'equipment'),
  ('5a628ada-6e20-404c-a95f-c5287883605b'::uuid, 'pozione', 'consumable'),
  ('3cc52d25-4782-4403-b0b7-5649b955de84'::uuid, 'armatura', 'equipment'),
  ('6c7e2a49-d614-40c0-852f-af78e35bbe1d'::uuid, 'pozione', 'consumable'),
  ('4ad8ec5a-b806-4297-9f98-93a5a87a562e'::uuid, 'pozione', 'consumable'),
  ('864db6c3-15ff-4dc1-a5b8-1efeb6b9d2c2'::uuid, 'armatura', 'equipment'),
  ('f0c28feb-0f89-44a8-9bf5-c284aeaea689'::uuid, 'pozione', 'consumable'),
  ('695037e3-d02b-4a1c-a15a-c6891b5bf48a'::uuid, 'consumabile', 'consumable'),
  ('41d9d895-9aec-4e76-94b7-5b8a0dc2542d'::uuid, 'consumabile', 'consumable'),
  ('513cc9c3-5f4d-4fe8-a5ad-4c87c3fb31cf'::uuid, 'consumabile', 'consumable'),
  ('bd755a3b-e270-4bee-87a6-57ffcfd7c2f0'::uuid, 'pozione', 'consumable'),
  ('19afbcfe-0a87-48b9-b8b6-f65297e67f1e'::uuid, 'bracciale', 'equipment'),
  ('7c146c18-3cca-47ee-9f47-6705b1bd28cf'::uuid, 'pozione', 'consumable'),
  ('7ef73acf-02ba-433d-a334-f8deb9bd8f3f'::uuid, 'pozione', 'consumable'),
  ('e1883dce-8918-45ba-ab80-b9f34cec38ec'::uuid, 'pozione', 'consumable'),
  ('ad1fb74e-97ca-4f12-8c56-99f5a40ccf8d'::uuid, 'oggetto_magico', 'misc'),
  ('1d7ecd6e-3f96-4414-bdcd-3f0fd69befdd'::uuid, 'oggetto', 'misc'),
  ('510f5d09-cfea-4458-9a5d-47af04524957'::uuid, 'oggetto_magico', 'misc'),
  ('9452d4ea-ed46-454d-be79-281cdda673d5'::uuid, 'oggetto_magico', 'misc'),
  ('4a46056b-ba05-40a3-adfc-3cc26662cc6d'::uuid, 'consumabile', 'consumable'),
  ('255cf0b0-f47e-4a11-9d28-5f73b64d941b'::uuid, 'oggetto_magico', 'equipment'),
  ('59bae87f-0fd2-4f86-80ed-c4e785633d20'::uuid, 'consumabile', 'consumable'),
  ('fd555b6b-5b03-48db-b6cb-08e5010bdcc8'::uuid, 'oggetto_magico', 'misc'),
  ('6bdd811c-b5c1-4c74-b42b-78246518f89a'::uuid, 'oggetto_magico', 'misc'),
  ('00d637d4-3391-4d28-bc8c-109c9353bfef'::uuid, 'oggetto', 'misc'),
  ('990763d2-1bec-4118-a21d-a8ef9fe6ef03'::uuid, 'oggetto', 'misc'),
  ('020c08dd-6be2-4062-8067-4fc57f41ceac'::uuid, 'oggetto', 'misc'),
  ('72f304c1-1e64-465f-a3c4-d7a2ed77c279'::uuid, 'oggetto_magico', 'equipment'),
  ('06062db3-d526-4c33-96da-9808e3609f56'::uuid, 'consumabile', 'consumable'),
  ('8bc0adc8-0ef1-4d96-801b-788a5e0b76b0'::uuid, 'oggetto_magico', 'misc'),
  ('1cd08763-c56f-4525-a3fc-15a1e38e3f11'::uuid, 'oggetto', 'misc'),
  ('c1a4ae41-c704-4b53-8476-d92005f259c4'::uuid, 'oggetto_magico', 'misc'),
  ('ac9cdc11-d9cc-4835-b693-28355072ec79'::uuid, 'oggetto_magico', 'misc'),
  ('9b3d28d9-50a5-4765-a6d0-a1133ce803b4'::uuid, 'oggetto_magico', 'misc'),
  ('0785b4e3-7287-4946-a2c2-720063e1f134'::uuid, 'oggetto_magico', 'misc'),
  ('b764b41f-59c1-428b-80ff-a1dcc5a08d8c'::uuid, 'oggetto_magico', 'misc'),
  ('4f9ca7a8-e25d-4711-a2ae-11ed9138612f'::uuid, 'oggetto_magico', 'misc'),
  ('f4243bd5-8ce1-4171-aafa-a2deea8062d5'::uuid, 'oggetto_magico', 'equipment'),
  ('d7d89f27-ed2b-48a1-9a47-a59e7949e534'::uuid, 'oggetto_magico', 'misc'),
  ('69ff74b5-2e37-42ab-95c1-f5010c4b8dd2'::uuid, 'oggetto_magico', 'equipment'),
  ('59f4b306-4e7b-444d-9ace-5ff4173d650f'::uuid, 'oggetto', 'misc'),
  ('45207210-1edc-48f8-a9c6-62eef8989a14'::uuid, 'oggetto', 'misc'),
  ('b8c199ad-3eeb-46d7-a6f0-7a673e94592a'::uuid, 'oggetto', 'misc'),
  ('ab55c0ed-5b76-435f-9e01-56540cb575f7'::uuid, 'oggetto_magico', 'equipment'),
  ('a7236a0a-cfaa-4313-99b7-88e5080037bf'::uuid, 'libro', 'misc'),
  ('cf8a060c-0392-4b71-a17e-432ac4c4c1b3'::uuid, 'libro', 'misc'),
  ('0a826abe-1230-4796-a736-45fde01b9185'::uuid, 'libro', 'misc'),
  ('8f886da5-1fc1-4340-876f-64481ab8fec0'::uuid, 'mappa', 'misc'),
  ('d04cdae9-b95c-4487-8e75-c3a7552d8ba8'::uuid, 'oggetto', 'misc'),
  ('362dcf37-7ae8-48a9-bdc2-65f5e7d6d2a4'::uuid, 'lettera', 'misc'),
  ('40939d7e-333d-4a34-8b1e-aacee99cbed1'::uuid, 'oggetto', 'misc'),
  ('7837becb-52cd-4328-9deb-249a95a53357'::uuid, 'bracciale', 'equipment'),
  ('538f4514-c28d-46f0-b9d9-203b6fe778b0'::uuid, 'oggetto_magico', 'equipment'),
  ('109553b3-f7a3-45c8-a04e-557b79d53b6d'::uuid, 'armatura', 'equipment'),
  ('590ce5f6-a2f8-4ade-9ca1-ba4b294489e1'::uuid, 'oggetto', 'misc'),
  ('6ab0725a-befa-4299-b4f5-923c78a62a80'::uuid, 'arco', 'equipment'),
  ('4d6e387c-e55b-41d3-a325-d53d9d3b57ae'::uuid, 'oggetto', 'misc'),
  ('5f8db26c-218b-4f7f-bfd9-9953182d5c6b'::uuid, 'oggetto', 'misc')
) as v (id, item_type, section)
where i.id = v.id;

update public.character_items i
set category_id = k.id
from (values
  ('2248c54e-dee3-44db-8c18-aa410a1adf55'::uuid, 'Cavalcature'),
  ('d5d66e71-74d1-49d3-a069-ca60eeb25f5c'::uuid, 'Rune')
) as v (id, category), public.character_item_categories k
where i.id = v.id and k.character_id = i.character_id and k.name = v.category;

-- I vincoli falliscono se un oggetto è rimasto senza tipo
alter table public.character_items
  add constraint character_items_type_or_category check ((item_type is null) <> (category_id is null)),
  add constraint character_items_section_with_type check ((section is null) = (item_type is null)),
  add constraint character_items_type_section check (
    item_type is null
    or (item_type in ('armatura', 'scudo', 'spada', 'arco') and section = 'equipment')
    or (item_type in ('anello', 'bracciale', 'oggetto_magico', 'oggetto') and section in ('equipment', 'misc'))
    or (item_type in ('pozione', 'consumabile') and section = 'consumable')
    or (item_type in ('libro', 'mappa', 'lettera') and section = 'misc')
  ),
  -- "In uso" solo in Equipaggiamento; per le categorie il comportamento lo controlla l'app
  add constraint character_items_equipped_section check (not equipped or section = 'equipment' or category_id is not null);

-- -----------------------------------------------------------------------------
-- Modifiche del Master: anche le categorie
-- -----------------------------------------------------------------------------
create or replace function private.log_master_edit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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
    continue when v_key in ('id', 'character_id', 'created_at', 'updated_at', 'sort_order', 'search');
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
$$;

create trigger character_item_categories_master_edit after insert or update or delete on public.character_item_categories
  for each row execute function private.log_master_edit();
