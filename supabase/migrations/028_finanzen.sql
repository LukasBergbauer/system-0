-- 028_finanzen.sql – Tabelle für das Modul „Finanzen“ (monatliche Posten).
-- Einmal im Supabase-SQL-Editor ausführen. Muster wie 026_pyramiden.sql.

-- art: einnahme, ausgabe oder kredit. betrag = Euro pro Monat.
create table public.finanz_posten (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titel       text not null default '',
  art         text not null default 'ausgabe' check (art in ('einnahme', 'ausgabe', 'kredit')),
  betrag      numeric(12, 2) not null default 0,
  reihenfolge bigint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted     boolean not null default false,
  server_at   timestamptz not null default now()
);

create index finanz_posten_abgleich on public.finanz_posten (user_id, server_at);
create trigger finanz_posten_sync before insert or update on public.finanz_posten for each row execute function public.sync_felder();
alter table public.finanz_posten enable row level security;
create policy "nur eigene Zeilen" on public.finanz_posten for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.finanz_posten to authenticated;
