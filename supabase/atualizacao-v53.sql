-- PRO Dragon Hub v53: redes sociais no perfil (só o nome de usuário, em redes conhecidas)
create or replace function public.redes_ok(r jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(r) <> 'object' then false else
    not exists (select 1 from jsonb_each(r) e where e.key not in ('instagram', 'x', 'tiktok', 'youtube', 'twitch') or jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^[A-Za-z0-9._-]{1,40}$') end
$$;
alter table public.profiles add column if not exists redes jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists redes_validas;
alter table public.profiles add constraint redes_validas check (public.redes_ok(redes));
grant update (redes) on public.profiles to authenticated;
notify pgrst, 'reload schema';
select public.redes_ok('{"x":"rafapro"}') as certo, public.redes_ok('{"site":"http://x"}') as errado;
