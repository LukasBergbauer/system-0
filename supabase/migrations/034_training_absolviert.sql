-- 034_training_absolviert.sql – Training: Einheit von Hand als absolviert (true) / nicht absolviert (false) markieren; leer = automatisch. Einmal im Supabase-SQL-Editor ausführen.
alter table public.einheiten add column if not exists absolviert boolean;
