begin;
create table public.builder_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
create table public.saved_builds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.builder_owner(user_id) on delete cascade,
  build jsonb not null check (jsonb_typeof(build) = 'object' and octet_length(build::text)<24000)
);
create index saved_builds_owner_idx on public.saved_builds(user_id);
create table public.offer_observations (
  sku text not null,
  retailer text not null check (retailer in ('Amazon.ca','Newegg.ca')),
  price_cents integer check(price_cents>0),
  stock text not null check(stock in ('in_stock','out_of_stock','unknown')),
  observed_at timestamptz not null,
  url text not null,
  primary key(sku,retailer,observed_at),
  check(stock<>'in_stock' or price_cents is not null)
);
alter table public.builder_owner enable row level security;
alter table public.saved_builds enable row level security;
alter table public.offer_observations enable row level security;
revoke all on public.builder_owner,public.saved_builds,public.offer_observations from public,anon,authenticated;
grant select on public.builder_owner to authenticated;
grant select, insert, update, delete on public.saved_builds to authenticated;
grant select on public.offer_observations to anon,authenticated;
grant all on public.offer_observations to service_role;
create policy owner_identity on public.builder_owner for select to authenticated using(user_id=(select auth.uid()));
create policy owner_builds on public.saved_builds for all to authenticated
using(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner))
with check(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner));
create policy read_offers on public.offer_observations for select to anon,authenticated using(true);
create table public.builder_access (
  user_id uuid primary key references public.builder_owner(user_id) on delete cascade,
  token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}

),
  created_at timestamptz not null default now()
);
alter table public.builder_access enable row level security;
revoke all on public.builder_access from public,anon,authenticated;
grant select,insert,update,delete on public.builder_access to authenticated;
grant select on public.builder_access to service_role;
create policy owner_access_keys on public.builder_access for all to authenticated
using(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner))
with check(user_id=(select auth.uid()) and exists(select 1 from public.builder_owner));
create table public.site_theme (
  singleton boolean primary key default true check(singleton),
  colors jsonb not null default '{}'::jsonb check(jsonb_typeof(colors)='object' and octet_length(colors::text)<8192),
  updated_at timestamptz not null default now()
);
alter table public.site_theme enable row level security;
revoke all on public.site_theme from public,anon,authenticated;
grant select on public.site_theme to anon,authenticated;
grant select,insert,update on public.site_theme to service_role;
create policy public_theme_read on public.site_theme for select to anon,authenticated using(true);
insert into public.site_theme(singleton,colors) values(true,'{}');
create table public.site_theme_revisions (
  revision bigint generated always as identity primary key,
  colors jsonb not null check(jsonb_typeof(colors)='object' and octet_length(colors::text)<8192),
  saved_at timestamptz not null
);
alter table public.site_theme_revisions enable row level security;
revoke all on public.site_theme_revisions from public,anon,authenticated,service_role;
grant select,insert on public.site_theme_revisions to service_role;
revoke all on sequence public.site_theme_revisions_revision_seq from public,anon,authenticated,service_role;
grant usage on sequence public.site_theme_revisions_revision_seq to service_role;
insert into public.site_theme_revisions(colors,saved_at) select colors,updated_at from public.site_theme;
create function public.record_site_theme_revision() returns trigger language plpgsql security invoker set search_path='' as $
begin
  new.updated_at := clock_timestamp();
  insert into public.site_theme_revisions(colors,saved_at) values(new.colors,new.updated_at);
  return new;
end;
$;
revoke all on function public.record_site_theme_revision() from public,anon,authenticated;
grant execute on function public.record_site_theme_revision() to service_role;
create trigger site_theme_revision_before_update before update on public.site_theme for each row execute function public.record_site_theme_revision();
commit;

