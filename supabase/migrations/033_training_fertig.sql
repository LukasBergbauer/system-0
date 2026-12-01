-- 033_training_fertig.sql – Training: Satz abgehakt (Haken in der Einheit, „Satz fertig“ im Durchlauf). Einmal im Supabase-SQL-Editor ausführen.
alter table public.saetze add column if not exists fertig boolean not null default false;
