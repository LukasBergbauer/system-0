-- 026_lernzettel_edits.sql – Eigene Änderungen an Lernzetteln (Physio → Datenbank → Meine Lernzettel): eine Zeile je Seite.
-- Einmal im Supabase-SQL-Editor ausführen. Muster wie in 001_basis.sql.
create table public.lernzettel_edits (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  pfad        text not null,
  html        text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted     boolean not null default false,
  server_at   timestamptz not null default now()
);

create index lernzettel_edits_abgleich on public.lernzettel_edits (user_id, server_at);

create trigger lernzettel_edits_sync
  before insert or update on public.lernzettel_edits
  for each row execute function public.sync_felder();

alter table public.lernzettel_edits enable row level security;

create policy "nur eigene Zeilen" on public.lernzettel_edits
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select, insert, update on public.lernzettel_edits to authenticated;
