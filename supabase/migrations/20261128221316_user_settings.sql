-- Impostazioni dell'utente (tema, caratteri, stile della quantità): valgono per tutte le schede
-- e su tutti i dispositivi. Le legge e le scrive solo l'utente. Vedi docs/02-database.md §2.1c.

create type public.ui_theme as enum ('light', 'dark');
create type public.quantity_control as enum ('pill', 'hover', 'spin', 'scrub');

create table public.user_settings (
  user_id          uuid primary key references public.profiles (id) on delete cascade,
  theme            public.ui_theme not null default 'light',
  font             text not null default 'manuale' check (length(font) > 0),
  quantity_control public.quantity_control not null default 'pill',
  updated_at       timestamptz not null default now()
);

create trigger user_settings_updated_at before update on public.user_settings
  for each row execute function private.set_updated_at();

alter table public.user_settings enable row level security;

create policy "user_settings_select" on public.user_settings for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_settings_insert" on public.user_settings for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "user_settings_update" on public.user_settings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
