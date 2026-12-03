-- 035_finanzen_schulden.sql – Finanzen: einzelne Schulden-Positionen (Rest, Rate, Zins, Tag, bis wann, von welchem Konto)
-- und Konto-Art „forderung“ (verliehenes Geld). Einmal im Supabase-SQL-Editor ausführen.

alter table public.finanz_konten drop constraint if exists finanz_konten_art_check;
alter table public.finanz_konten add constraint finanz_konten_art_check
  check (art in ('bar', 'giro', 'spar', 'depot', 'kredit', 'forderung'));

-- konto_id = Gruppe (Kredit-Konto: TF Bank, Klarna, PayPal), von_konto_id = Abbuchung.
-- rest leer = unbekannt (Rate läuft weiter). einmal = eine Zahlung am Datum „bis“, sonst monatlich am Tag, bis „bis“.
create table public.finanz_schulden (
  id           uuid primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titel        text not null default '',
  konto_id     uuid,
  von_konto_id uuid,
  rest         numeric(12, 2),
  gesamt       numeric(12, 2),
  rate         numeric(12, 2) not null default 0,
  zins         numeric(12, 2) not null default 0,
  tag          smallint check (tag between 1 and 31),
  einmal       boolean not null default false,
  bis          date,
  stand_am     date,
  reihenfolge  bigint not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted      boolean not null default false,
  server_at    timestamptz not null default now()
);
create index finanz_schulden_abgleich on public.finanz_schulden (user_id, server_at);
create trigger finanz_schulden_sync before insert or update on public.finanz_schulden for each row execute function public.sync_felder();
alter table public.finanz_schulden enable row level security;
create policy "nur eigene Zeilen" on public.finanz_schulden for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.finanz_schulden to authenticated;
