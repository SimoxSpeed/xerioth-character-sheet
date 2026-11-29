-- Inventario: tolte le vecchie categoria (Utilizzabile / Equipaggiamento) e tipo arma/armatura.
-- Il loro contenuto passa in item_type e section (migrazione inventory_item_types).
-- Lanciata a mano dall'SQL Editor (l'MCP rifiuta i DROP) e poi registrata in supabase_migrations.

alter table public.character_items drop column category, drop column slot;
drop type public.item_category;
drop type public.item_slot;
