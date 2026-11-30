-- 029_finanzen_bestand.sql – Finanzen: Konten (Bar, Girokonto …), Kontostände mit Datum, Buchungen mit Datum,
-- feste Posten mit Konto, Rhythmus, Zeitraum und Kredit-Details. Einmal im Supabase-SQL-Editor ausführen.

-- Feste Posten: von welchem Konto, wie oft, ab/bis wann. Kredit: Restschuld zu einem Datum, Zins % pro Jahr.
alter table public.finanz_posten
  add column konto_id      uuid,
  add column rhythmus      text not null default 'monatlich' check (rhythmus in ('monatlich', 'quartal', 'jaehrlich')),
  add column ab            date,
  add column bis           date,
  add column restschuld    numeric(12, 2),
  add column restschuld_am date,
  add column zins          numeric(5, 2);

-- Konten / Töpfe. art: bar, giro, spar, depot.
create table public.finanz_konten (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null default '',
  art         text not null default 'giro' check (art in ('bar', 'giro', 'spar', 'depot')),
  reihenfolge bigint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted     boolean not null default false,
  server_at   timestamptz not null default now()
);

-- Bestandsaufnahme: Stand eines Kontos an einem Datum.
create table public.finanz_staende (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  konto_id    uuid not null,
  datum       date not null default current_date,
  betrag      numeric(12, 2) not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted     boolean not null default false,
  server_at   timestamptz not null default now()
);

-- Einzelne Ein- und Ausgaben mit Datum.
create table public.finanz_buchungen (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  datum       date not null default current_date,
  titel       text not null default '',
  art         text not null default 'ausgabe' check (art in ('einnahme', 'ausgabe')),
  betrag      numeric(12, 2) not null default 0,
  konto_id    uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted     boolean not null default false,
  server_at   timestamptz not null default now()
);

create index finanz_konten_abgleich on public.finanz_konten (user_id, server_at);
create index finanz_staende_abgleich on public.finanz_staende (user_id, server_at);
create index finanz_buchungen_abgleich on public.finanz_buchungen (user_id, server_at);
create trigger finanz_konten_sync before insert or update on public.finanz_konten for each row execute function public.sync_felder();
create trigger finanz_staende_sync before insert or update on public.finanz_staende for each row execute function public.sync_felder();
create trigger finanz_buchungen_sync before insert or update on public.finanz_buchungen for each row execute function public.sync_felder();
alter table public.finanz_konten enable row level security;
alter table public.finanz_staende enable row level security;
alter table public.finanz_buchungen enable row level security;
create policy "nur eigene Zeilen" on public.finanz_konten for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "nur eigene Zeilen" on public.finanz_staende for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "nur eigene Zeilen" on public.finanz_buchungen for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.finanz_konten, public.finanz_staende, public.finanz_buchungen to authenticated;
