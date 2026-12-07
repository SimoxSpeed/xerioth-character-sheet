-- Ordinamenti: tolte le colonne vecchie, sostituite da sort_by_direction
-- (Poteri per personaggio e sezione in character_power_sorts, verso delle Capacità in skill_sort_direction).
-- L'MCP rifiuta i DROP: lanciata dall'SQL Editor di Supabase e poi registrata in
-- supabase_migrations.schema_migrations. Vedi docs/02-database.md.

alter table public.user_settings drop column power_sort, drop column power_sort_desc;
alter table public.character_attributes drop column skill_sort_desc;
