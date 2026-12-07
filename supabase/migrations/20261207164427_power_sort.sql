-- Ordinamento dei poteri scelto dall'utente (docs/03 "Poteri"): criterio e verso, uguali su tutti i dispositivi
create type public.power_sort as enum ('custom', 'name', 'level', 'cost', 'cast_time');

alter table public.user_settings
  add column power_sort public.power_sort not null default 'custom',
  add column power_sort_desc boolean not null default false;
