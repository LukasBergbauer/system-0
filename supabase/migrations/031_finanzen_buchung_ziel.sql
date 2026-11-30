-- 031_finanzen_buchung_ziel.sql – Finanzen: einzelne Buchungen auch als Kredit-Zahlung oder Umbuchung (Konto → Konto).
-- Einmal im Supabase-SQL-Editor ausführen.

alter table public.finanz_buchungen drop constraint if exists finanz_buchungen_art_check;
alter table public.finanz_buchungen add constraint finanz_buchungen_art_check
  check (art in ('einnahme', 'ausgabe', 'kredit', 'umbuchung'));

alter table public.finanz_buchungen add column nach_konto_id uuid;
