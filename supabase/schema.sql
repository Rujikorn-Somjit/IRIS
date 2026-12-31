-- IRiskPad Supabase Realtime & Cloud Sync Schema (Idempotent)
-- รันคำสั่งนี้ใน Supabase Dashboard -> SQL Editor

create table if not exists public.iriskpad_rooms (
  room_id text primary key,
  payload jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.iriskpad_rooms enable row level security;

drop policy if exists "iriskpad_public_rw" on public.iriskpad_rooms;
create policy "iriskpad_public_rw" on public.iriskpad_rooms
  for all using (true) with check (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'iriskpad_rooms'
  ) then
    alter publication supabase_realtime add table public.iriskpad_rooms;
  end if;
end $$;
