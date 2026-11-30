-- 032_finanzen_halbjahr.sql – Finanzen: Rhythmus „halbjährlich“ für feste Posten. Einmal im Supabase-SQL-Editor ausführen.

alter table public.finanz_posten drop constraint if exists finanz_posten_rhythmus_check;
alter table public.finanz_posten add constraint finanz_posten_rhythmus_check
  check (rhythmus in ('monatlich', 'quartal', 'halbjahr', 'jaehrlich'));
