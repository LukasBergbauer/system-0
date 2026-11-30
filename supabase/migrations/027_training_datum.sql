-- 027_training_datum.sql – Training: Plan-Einheiten mit festem Datum (z. B. Wettkampf-Vorbereitung),
-- Hinweis je Plan-Einheit und je Satz (Pace, Pausen …; der Durchlauf zeigt ihn). Einmal im Supabase-SQL-Editor ausführen.
alter table public.plan_einheiten add column if not exists datum date;
alter table public.plan_einheiten add column if not exists notiz text not null default '';
alter table public.saetze add column if not exists hinweis text;
