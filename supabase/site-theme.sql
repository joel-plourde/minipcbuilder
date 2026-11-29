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