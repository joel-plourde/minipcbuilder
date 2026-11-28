create table public.builder_access (
  user_id uuid primary key references public.builder_owner(user_id) on delete cascade,
  token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
alter table public.builder_access enable row level security;
revoke all on public.builder_access from public,anon,authenticated;
grant select,insert,update,delete on public.builder_access to authenticated;
grant select on public.builder_access to service_role;
create policy owner_access_keys on public.builder_access for all to authenticated
using(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner))
with check(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner));