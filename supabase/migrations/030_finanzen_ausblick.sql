-- 030_finanzen_ausblick.sql – Finanzen: Kredit-Konten (Schuld als positiver Stand), Umbuchungen zwischen Konten,
-- Tag im Monat für feste Posten (für den Ausblick). Einmal im Supabase-SQL-Editor ausführen.

alter table public.finanz_konten drop constraint if exists finanz_konten_art_check;
alter table public.finanz_konten add constraint finanz_konten_art_check
  check (art in ('bar', 'giro', 'spar', 'depot', 'kredit'));

alter table public.finanz_posten drop constraint if exists finanz_posten_art_check;
alter table public.finanz_posten add constraint finanz_posten_art_check
  check (art in ('einnahme', 'ausgabe', 'kredit', 'umbuchung'));

-- tag: 1–31 (größer als der Monat = letzter Tag). nach_konto_id: Ziel bei Umbuchung bzw. Kredit-Konto bei Kredit-Rate.
alter table public.finanz_posten
  add column tag           smallint check (tag between 1 and 31),
  add column nach_konto_id uuid;
