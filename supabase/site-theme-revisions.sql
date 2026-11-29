begin;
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
create function public.record_site_theme_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  new.updated_at := clock_timestamp();
  insert into public.site_theme_revisions(colors,saved_at) values(new.colors,new.updated_at);
  return new;
end;
$$;
revoke all on function public.record_site_theme_revision() from public,anon,authenticated;
grant execute on function public.record_site_theme_revision() to service_role;
create trigger site_theme_revision_before_update before update on public.site_theme for each row execute function public.record_site_theme_revision();
commit;
