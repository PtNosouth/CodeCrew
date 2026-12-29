begin;
create table if not exists public.crew_profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  handle text not null check (handle ~ '^[A-Za-z0-9-]{1,39}$'),
  joined timestamptz not null default now()
);
create table if not exists public.crew_records (
  id serial primary key,
  owner uuid not null default auth.uid() references public.crew_profiles(id) on delete cascade,
  day date not null check (day between date '2026-12-29' and (now() at time zone 'Asia/Hong_Kong')::date),
  number integer not null check (number between 1 and 999999),
  title text not null check (length(trim(title)) between 1 and 120),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  tags text not null default '' check (length(tags)<=100),
  minutes integer not null default 0 check (minutes between 0 and 1440),
  note text not null default '' check (length(note)<=12000),
  revision integer not null default 1,
  unique(owner,day,number)
);

-- Only verified GitHub identities can join. Never copy email, tokens or mutable user metadata.
create or replace function public.join_crew() returns void
language plpgsql security definer set search_path='' as $$
declare login text;
begin
  select coalesce(identity_data->>'user_name',identity_data->>'preferred_username')
    into login from auth.identities where user_id=auth.uid() and provider='github' limit 1;
  if login is null then raise exception 'GitHub sign in required'; end if;
  insert into public.crew_profiles(id,handle) values (auth.uid(),login)
    on conflict(id) do update set handle=excluded.handle where crew_profiles.handle is distinct from excluded.handle;
end;
$$;
revoke all on function public.join_crew() from public, anon;
grant execute on function public.join_crew() to authenticated;

alter table public.crew_profiles enable row level security;
alter table public.crew_records enable row level security;
revoke all on public.crew_profiles,public.crew_records from public, anon, authenticated;
grant select on public.crew_profiles,public.crew_records to anon,authenticated;
grant usage on sequence public.crew_records_id_seq to authenticated;
grant insert (day,number,title,difficulty,tags,minutes,note),update(day,number,title,difficulty,tags,minutes,note),delete on public.crew_records to authenticated;
drop policy if exists public_profiles on public.crew_profiles;
create policy public_profiles on public.crew_profiles for select to anon,authenticated using(true);
drop policy if exists public_records on public.crew_records;
create policy public_records on public.crew_records for select to anon,authenticated using(day >= date '2026-12-29');
drop policy if exists own_records on public.crew_records;
create policy own_records on public.crew_records for all to authenticated
  using ((select auth.uid())=owner and day >= date '2026-12-29')
  with check ((select auth.uid())=owner and day >= date '2026-12-29');
create or replace function public.crew_revision() returns trigger language plpgsql set search_path='' as $$
begin new.revision=old.revision+1; return new; end;
$$;
drop trigger if exists crew_revision on public.crew_records;
create trigger crew_revision before update on public.crew_records for each row execute function public.crew_revision();
commit;
