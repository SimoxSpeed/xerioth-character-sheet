-- Inventario: il comportamento delle categorie personalizzate non decide più niente
-- (Equipaggiabile è dell'oggetto, Usa viene dal tipo o dalle cariche): si toglie.
-- L'MCP rifiuta i DROP: lanciata dall'SQL Editor di Supabase e poi registrata in
-- supabase_migrations.schema_migrations. Vedi docs/02-database.md.

alter table public.character_item_categories drop column behavior;
drop type public.item_behavior;
